import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import SimpleMde from 'react-simplemde-editor';
import 'easymde/dist/easymde.min.css';
import { toast } from 'react-toastify';

import { TextField, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

import { useUploadImageMutation, useCreatePostMutation, useGetOnePostQuery, useEditPostMutation } from '../../services/postsApi';
import { API_URL, POST_CATEGORIES } from '../../utils/constants';
import { Button } from '../../components/ui/Button';
import Seo from '../../components/Seo';
import Loader from '../../components/Loader';

import styles from './CreatePost.module.scss';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGES = 'image/jpeg,image/png,image/gif,image/webp';

/** Turns an RTK Query error into a list of readable messages. */
export const readErrors = (error, fallback) => {
	const data = error?.data;
	if (Array.isArray(data?.errors)) {
		return data.errors.map((err) => (typeof err === 'string' ? err : err.msg || err.message || 'Validation error'));
	}
	if (data?.message) return [data.message];
	if (typeof data === 'string') return [data];
	return [fallback];
};

const CreatePost = () => {
	const [image, setImage] = useState('');
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [category, setCategory] = useState('');
	const [text, setText] = useState('');
	const [preview, setPreview] = useState('');
	const [errors, setErrors] = useState([]);

	const navigate = useNavigate();
	const inputRef = useRef(null);
	const { id } = useParams();
	const isEditing = Boolean(id);
	const userId = useSelector((state) => state.auth.data?._id);

	const [uploadImage, { isLoading: isUploading }] = useUploadImageMutation();
	const [createPost, { isLoading: isCreating }] = useCreatePostMutation();
	const [editPost, { isLoading: isSaving }] = useEditPostMutation();
	const { data, isLoading: isLoadingPost, isError: isPostError } = useGetOnePostQuery(id, { skip: !isEditing });

	const isOwner = !isEditing || (data && data.user?._id === userId);

	useEffect(() => {
		if (data) {
			setTitle(data.title || '');
			setCategory(data.category || '');
			setDescription(data.description || '');
			setText(data.text || '');
			setImage(data.imageUrl || '');
		}
	}, [data]);

	useEffect(() => () => {
		if (preview) URL.revokeObjectURL(preview);
	}, [preview]);

	const handleChangeFile = async (event) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) return;
		if (file.size > MAX_IMAGE_SIZE) {
			setErrors(['Image is too large. Maximum size is 5 MB.']);
			return;
		}

		setErrors([]);
		setPreview(URL.createObjectURL(file));

		const formData = new FormData();
		formData.append('image', file);
		try {
			const result = await uploadImage(formData).unwrap();
			setImage(result.url);
		} catch (error) {
			setPreview('');
			setErrors(readErrors(error, 'Could not upload the image'));
		}
	};

	const removeImage = () => {
		setImage('');
		setPreview('');
	};

	const onSubmitPost = async (event) => {
		event?.preventDefault();
		setErrors([]);

		const fields = { title, imageUrl: image, text, description, category };

		try {
			const result = isEditing ? await editPost({ id, fields }).unwrap() : await createPost(fields).unwrap();
			const postId = isEditing ? id : result._id;
			navigate(`/posts/post-detail/${postId}`);
			toast.success(isEditing ? 'Post has been edited' : 'Post has been created');
		} catch (error) {
			setErrors(readErrors(error, 'An error occurred while saving the post'));
		}
	};

	// Draft autosave is kept per post, so editing one post never overwrites another draft.
	const editorOptions = useMemo(() => ({
		spellChecker: false,
		autosave: {
			enabled: true,
			delay: 1000,
			uniqueId: isEditing ? `edit-post-${id}` : 'create-post-editor',
		},
		minHeight: '300px',
		autofocus: false,
		placeholder: 'Write your post here...',
		status: false,
	}), [isEditing, id]);

	if (isEditing && isLoadingPost) return <Loader label="Loading post…" />;

	if (isEditing && (isPostError || !isOwner)) {
		return (
			<div className="error-state" role="alert">
				<Seo title="Cannot edit post" noindex />
				<h1>{isPostError ? 'Post not found' : 'You can only edit your own posts'}</h1>
				<Button btnName="Back to posts" onClick={() => navigate('/posts')} />
			</div>
		);
	}

	const isBusy = isUploading || isCreating || isSaving;
	const heading = isEditing ? 'Edit Post' : 'Create a Post';

	return (
		<div className={styles.postEditor}>
			<Seo title={heading} noindex />
			<div className="container">
				<form className={styles.postEditorWrapper} onSubmit={onSubmitPost} noValidate>
					<h1>{heading}</h1>
					<div className={styles.image}>
						<Button
							onClick={() => inputRef.current?.click()}
							btnName={isUploading ? 'Uploading…' : image ? 'Change cover' : 'Load cover image'}
							isYellow
							disabled={isUploading}
						/>
						<input
							ref={inputRef}
							type="file"
							accept={ACCEPTED_IMAGES}
							hidden
							onChange={handleChangeFile}
							aria-label="Cover image"
						/>
						{(image || preview) && (
							<>
								<Button onClick={removeImage} btnName="Remove cover" isYellow />
								<img
									src={preview || `${API_URL}${image}`}
									alt="Cover preview"
									onError={(e) => {
										e.currentTarget.style.display = 'none';
									}}
								/>
							</>
						)}
					</div>
					{errors.length > 0 && (
						<div className={styles.errorContainer} role="alert">
							{errors.map((error, index) => (
								<div key={index} className={styles.errorMessage}>
									{error}
								</div>
							))}
						</div>
					)}
					<div className={styles.formColWrapper}>
						<TextField
							value={title}
							className='field'
							label='Post Title'
							placeholder='Post Title'
							fullWidth
							required
							inputProps={{ maxLength: 150 }}
							classes={{ root: styles.title }}
							onChange={(e) => setTitle(e.target.value)}
						/>
						<TextField
							value={description}
							className='field'
							label='Description'
							placeholder='Description'
							fullWidth
							required
							inputProps={{ maxLength: 300 }}
							classes={{ root: styles.title }}
							onChange={(e) => setDescription(e.target.value)}
						/>
						<FormControl fullWidth className={styles.categoryFormControl} required>
							<InputLabel
								id="post-category"
								sx={{
									color: 'var(--grey-50)',
									'&.Mui-focused': { color: 'var(--grey-50) !important' }
								}}
							>
								Category
							</InputLabel>
							<Select
								labelId="post-category"
								className={styles.selectCategory}
								id="category"
								value={category}
								label="Category"
								onChange={(e) => setCategory(e.target.value)}
								MenuProps={{
									PaperProps: {
										className: styles.categoryMenuPaper,
									},
								}}
							>
								{POST_CATEGORIES.map(({ value, label }) => (
									<MenuItem key={value} className={styles.categoryMenuItem} value={value}>{label}</MenuItem>
								))}
							</Select>
						</FormControl>
					</div>
					<SimpleMde className={styles.editor} options={editorOptions} onChange={setText} value={text} />
					<div className={styles.buttons}>
						<Button
							type="submit"
							btnName={isCreating || isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Add Post'}
							isYellow
							disabled={isBusy}
						/>
						<Button onClick={() => navigate(-1)} btnName="Cancel" isYellow />
					</div>
				</form>
			</div>
		</div>
	)
}

export default CreatePost
