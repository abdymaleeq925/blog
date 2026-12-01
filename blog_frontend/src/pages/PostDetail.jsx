import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import ReactMarkdown from "react-markdown";
import Modal from "react-modal";
import { toast } from 'react-toastify';

import ClearIcon from "@mui/icons-material/esm/Clear";
import EditIcon from "@mui/icons-material/esm/Edit";
import DeleteIcon from '@mui/icons-material/esm/Delete';
import TelegramIcon from "@mui/icons-material/esm/Telegram";
import WhatsAppIcon from "@mui/icons-material/esm/WhatsApp";
import EmailIcon from "@mui/icons-material/esm/Email";
import ContentCopyIcon from "@mui/icons-material/esm/ContentCopy";

import likedIcon from "../assets/icons/likedIcon.svg";
import likeIcon from "../assets/icons/likeIcon.svg";
import viewsIcon from "../assets/icons/viewsIcon.svg";
import shareIcon from "../assets/icons/shareIcon.svg";
import arrowDownIcon from "../assets/icons/arrowDownIcon.svg";
import exploreIcon from '../assets/icons/exploreIcon.svg';

import PostItem from "../components/PostItem";
import Comment from "../components/Comment";
import Seo from "../components/Seo";
import Loader from "../components/Loader";
import { Button } from "../components/ui/Button";
import { calculateReadingTime } from "../utils/readingTime";
import { API_URL, SITE_NAME, SITE_URL } from "../utils/constants";
import { generateTableOfContents, scrollToHeading, slugify } from "../utils/tableOfContents";
import {
  useGetOnePostQuery,
  useGetPostsQuery,
  useAddViewMutation,
  useLikeTogglePostMutation,
  useShareTogglePostMutation,
  useToggleCommentMutation,
  useLikeToggleCommentMutation,
  useReplyToggleCommentMutation,
  useRemovePostMutation,
} from "../services/postsApi";

import "../styles/postDetail.scss";

if (typeof document !== 'undefined' && document.getElementById('root')) {
  Modal.setAppElement("#root");
}

const extractText = (node) => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node?.props?.children) return extractText(node.props.children);
  return '';
};

/** Headings get ids so the table of contents can scroll to them. */
const headingWithId = (Tag) => {
  const Heading = ({ node, children, ...props }) => (
    <Tag id={slugify(extractText(children))} {...props}>{children}</Tag>
  );
  return Heading;
};

const MARKDOWN_COMPONENTS = {
  h1: headingWithId('h2'), // the page already has the post title as <h1>
  h2: headingWithId('h2'),
  h3: headingWithId('h3'),
  h4: headingWithId('h4'),
  h5: headingWithId('h5'),
  h6: headingWithId('h6'),
};

/** Up to 3 other posts, same category first, newest first. */
export const pickSimilarPosts = (posts = [], current) => {
  const others = [...posts].reverse().filter((post) => post._id !== current?._id);
  const sameCategory = others.filter((post) => post.category === current?.category);
  const rest = others.filter((post) => post.category !== current?.category);
  return [...sameCategory, ...rest].slice(0, 3);
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '—';

const PostDetail = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const contentRef = useRef(null);
  const viewedRef = useRef(null);

  const userId = useSelector((state) => state?.auth?.data?._id);
  const isLoggedIn = useSelector((state) => state?.auth?.isLoggedIn);

  const { data: post, isLoading, isError, error, refetch } = useGetOnePostQuery(postId);
  const { data: postList } = useGetPostsQuery();
  const [addView] = useAddViewMutation();
  const [likeTogglePost] = useLikeTogglePostMutation();
  const [shareTogglePost] = useShareTogglePostMutation();
  const [toggleComment, { isLoading: isSendingComment }] = useToggleCommentMutation();
  const [likeToggleComment] = useLikeToggleCommentMutation();
  const [replyToggleComment] = useReplyToggleCommentMutation();
  const [removePost, { isLoading: isDeleting }] = useRemovePostMutation();

  const [state, setState] = useState({
    commentLikes: {},
    comment: "",
    replyComment: "",
    isFullText: false,
    isReplyOpen: {},
  });
  const [likes, setLikes] = useState(null);
  const [shareCount, setShareCount] = useState(null);
  const [viewsCount, setViewsCount] = useState(null);
  const [showReadMoreButton, setShowReadMoreButton] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [commentToDelete, setCommentToDelete] = useState(null);

  const closeModal = () => {
    setActiveModal(null);
    setCommentToDelete(null);
  };

  const shareUrl = `${SITE_URL}/posts/post-detail/${postId}`;
  const shareText = `Check out this post "${post?.title || ''}"`;
  const shareLinks = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    gmail:
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&su=${encodeURIComponent("Interesting post to check out")}` +
      `&body=${encodeURIComponent(`Hi!\n\n${shareText} at ${shareUrl}\n\nCheers!`)}`,
  };

  // Count a view once per opened post (not on every refetch).
  useEffect(() => {
    if (viewedRef.current === postId) return;
    viewedRef.current = postId;
    addView(postId)
      .unwrap()
      .then((res) => setViewsCount(res.viewsCount))
      .catch(() => {});
  }, [postId, addView]);

  // Reset local overrides when the post data changes.
  useEffect(() => {
    setLikes(null);
    setShareCount(null);
    if (!post?.comments) return;
    const commentLikes = {};
    const collect = (comment) => {
      commentLikes[comment._id] = comment.likes || [];
      comment.replies?.forEach(collect);
    };
    post.comments.forEach(collect);
    setState((prev) => ({ ...prev, commentLikes }));
  }, [post]);

  useEffect(() => {
    if (contentRef.current) {
      setShowReadMoreButton(contentRef.current.scrollHeight > 600);
    }
  }, [post?.text]);

  const readingTime = useMemo(() => calculateReadingTime(post?.text), [post?.text]);
  const tableOfContents = useMemo(() => generateTableOfContents(post?.text), [post?.text]);
  const similarPosts = useMemo(() => pickSimilarPosts(postList?.posts, post), [postList?.posts, post]);

  const currentLikes = likes ?? post?.likes ?? [];
  const isLiked = currentLikes.some((like) => like._id === userId);
  const totalShares = shareCount ?? (post?.shares?.length || 0) + (post?.anonSharesCount || 0);
  const isClipped = showReadMoreButton && !state.isFullText;
  const isAuthor = Boolean(userId) && userId === post?.user?._id;

  const goToLogin = () => navigate('/profile/registration', { state: { from: `/posts/post-detail/${postId}` } });

  const handleToggleLikePost = async () => {
    if (!isLoggedIn) return goToLogin();
    const previous = currentLikes;
    const optimistic = isLiked
      ? previous.filter((like) => like._id !== userId)
      : [...previous, { _id: userId }];
    setLikes(optimistic);
    try {
      const response = await likeTogglePost({ postId, state: !isLiked }).unwrap();
      setLikes(response.likes);
    } catch {
      setLikes(previous);
      toast.error("Could not update the like. Please try again.");
    }
    return undefined;
  };

  const handleSharePost = async () => {
    const alreadyShared = userId && post?.shares?.some((user) => user._id === userId);
    if (alreadyShared) return;
    try {
      const updated = await shareTogglePost({ postId }).unwrap();
      setShareCount((updated.shares?.length || 0) + (updated.anonSharesCount || 0));
    } catch {
      // sharing still works even if the counter fails
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied to clipboard!");
      await handleSharePost();
      closeModal();
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const handleAddComment = async () => {
    if (!state.comment.trim()) return;
    try {
      await toggleComment({ postId, commentText: state.comment, booleanState: true }).unwrap();
      setState((prev) => ({ ...prev, comment: "" }));
    } catch (err) {
      toast.error(err?.data?.errors?.[0]?.msg || "Could not send the comment");
    }
  };

  const handleLikeToggleComment = async (booleanState, commentId, parentComment) => {
    try {
      const response = await likeToggleComment({ postId, commentId, booleanState, parentComment }).unwrap();
      const updatedComment = parentComment
        ? response
        : response?.comments?.find((comment) => comment._id === commentId);
      if (updatedComment) {
        setState((prev) => ({
          ...prev,
          commentLikes: { ...prev.commentLikes, [commentId]: updatedComment.likes || [] },
        }));
      }
    } catch {
      toast.error("Could not update the like");
    }
  };

  const handleReplyToggle = (commentId) => {
    setState((prev) => ({
      ...prev,
      replyComment: "",
      isReplyOpen: prev.isReplyOpen[commentId] ? {} : { [commentId]: true },
    }));
  };

  const handleReply = async (commentId, replyId) => {
    if (!state.replyComment.trim()) return;
    try {
      await replyToggleComment({
        postId,
        commentId,
        commentText: state.replyComment,
        booleanState: true,
        replyId,
      }).unwrap();
      setState((prev) => ({ ...prev, replyComment: "", isReplyOpen: {} }));
    } catch (err) {
      toast.error(err?.data?.errors?.[0]?.msg || "Could not send the reply");
    }
  };

  const askDeleteComment = (comment) => {
    setCommentToDelete(comment);
    setActiveModal("delete-comment");
  };

  const handleDeleteComment = async () => {
    const comment = commentToDelete;
    if (!comment) return;
    try {
      if (comment.parentCommentId) {
        await replyToggleComment({
          postId,
          commentId: comment.parentCommentId,
          replyId: comment._id,
          booleanState: false,
        }).unwrap();
      } else {
        await toggleComment({ postId, commentId: comment._id, booleanState: false }).unwrap();
      }
      toast.success("Comment deleted");
    } catch {
      toast.error("Could not delete the comment");
    } finally {
      closeModal();
    }
  };

  const handleDeletePost = async () => {
    try {
      await removePost(postId).unwrap();
      closeModal();
      toast.success("Post has been deleted");
      navigate('/');
    } catch {
      toast.error("Could not delete the post");
    }
  };

  if (isLoading) return <Loader label="Loading post…" />;

  if (isError || !post) {
    const notFound = error?.status === 404;
    return (
      <div className="error-state" role="alert">
        <Seo title={notFound ? "Post not found" : "Error"} noindex />
        <h1>{notFound ? "Post not found" : "Could not load the post"}</h1>
        <p>{notFound ? "It may have been deleted or the link is wrong." : "Please check your connection and try again."}</p>
        {notFound ? (
          <Button btnName="All posts" onClick={() => navigate('/posts')} btnIcon={exploreIcon} />
        ) : (
          <Button btnName="Try again" onClick={refetch} />
        )}
      </div>
    );
  }

  const imageUrl = post.imageUrl ? `${API_URL}${post.imageUrl}` : undefined;

  return (
    <article className="single-post">
      <Seo
        title={post.title}
        description={post.description || `Read about ${post.category} on ${SITE_NAME}`}
        image={imageUrl}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          image: imageUrl ? [imageUrl] : undefined,
          datePublished: post.createdAt,
          dateModified: post.updatedAt,
          author: { '@type': 'Person', name: post.user?.fullName },
          publisher: { '@type': 'Organization', name: SITE_NAME },
          mainEntityOfPage: shareUrl,
        }}
      />
      <div className="single-post-heading-container">
        {imageUrl && (
          <img
            className="single-post-image"
            src={imageUrl}
            alt=""
            fetchPriority="high"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        <h1 className="single-post-title">{post.title}</h1>
      </div>
      <div className="container">
        <div className="single-post__wrapper">
          <div className="single-post__content">
            <div ref={contentRef} className={`content-clipper ${isClipped ? 'clipped' : ''}`}>
              <ReactMarkdown components={MARKDOWN_COMPONENTS}>{post.text}</ReactMarkdown>

              {isClipped && (
                <div className="read-more-overlay">
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => setState((prev) => ({ ...prev, isFullText: true }))}
                  >
                    Read Full Blog <img src={arrowDownIcon} alt="" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            <section className="comments" aria-labelledby="comments-title">
              <h2 id="comments-title">Comments</h2>
              {isLoggedIn ? (
                <div className="comments-input-box">
                  <label htmlFor="newComment" className="visually-hidden">Write your comment</label>
                  <textarea
                    id="newComment"
                    placeholder="Write your comment..."
                    maxLength={2000}
                    value={state.comment}
                    onChange={(e) => setState((prev) => ({ ...prev, comment: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="action-btn"
                    onClick={handleAddComment}
                    disabled={!state.comment.trim() || isSendingComment}
                  >
                    {isSendingComment ? "Sending…" : "Send"}
                  </button>
                </div>
              ) : (
                <p>
                  <button type="button" className="btn-reply" onClick={goToLogin}>Log in</button> to join the discussion.
                </p>
              )}
              {post.comments?.length > 0 ? (
                post.comments.map((comment) => (
                  <Comment
                    key={comment._id}
                    comment={comment}
                    postAuthorId={post.user?._id}
                    userId={userId}
                    isLoggedIn={isLoggedIn}
                    onLoginRequired={goToLogin}
                    onLike={handleLikeToggleComment}
                    onReplyToggle={handleReplyToggle}
                    onReply={handleReply}
                    onDelete={askDeleteComment}
                    state={state}
                    setState={setState}
                  />
                ))
              ) : (
                <p className="no-comments">No comments yet. Be the first!</p>
              )}
            </section>
          </div>
          <aside className="single-post__details">
            <div className="cta-counters">
              <button
                type="button"
                className="counts"
                onClick={handleToggleLikePost}
                aria-pressed={isLiked}
                aria-label={`${isLiked ? 'Unlike' : 'Like'} this post, ${currentLikes.length} likes`}
              >
                <img src={isLiked ? likedIcon : likeIcon} alt="" aria-hidden="true" />
                <span>{currentLikes.length}</span>
              </button>
              <div className="counts" aria-label={`${viewsCount ?? post.viewsCount ?? 0} views`}>
                <img src={viewsIcon} alt="" aria-hidden="true" /> <span>{viewsCount ?? post.viewsCount ?? 0}</span>
              </div>
              <button
                type="button"
                className="counts"
                onClick={() => setActiveModal("share")}
                aria-label={`Share this post, shared ${totalShares} times`}
              >
                <img src={shareIcon} alt="" aria-hidden="true" /> <span>{totalShares}</span>
              </button>
            </div>
            <div className="info">
              <div className="info-text">
                <p>Publication Date</p>
                <span>{formatDate(post.createdAt)}</span>
              </div>
              <div className="info-text">
                <p>Category</p>
                <span>{post.category}</span>
              </div>
              <div className="info-text">
                <p>Reading Time</p>
                <span>{readingTime} min</span>
              </div>
              <div className="info-text">
                <p>Author Name</p>
                <span>{post.user?.fullName}</span>
              </div>
            </div>
            {tableOfContents.length > 0 && (
              <nav className="table-contents" aria-labelledby="toc-title">
                <p id="toc-title">Table of Contents</p>
                <ol className="content-list">
                  {tableOfContents.map((item) => (
                    <li key={`${item.id}-${item.lineIndex}`} className={`content-title level-${item.level}`}>
                      <button type="button" onClick={() => scrollToHeading(item.id)} className="content-link">
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            {isAuthor && (
              <div className="post-cta">
                <button type="button" className="action-btn" onClick={() => navigate(`/posts/edit/${postId}`)}>
                  <EditIcon aria-hidden="true" />
                  Edit Post
                </button>
                <button type="button" className="action-btn" onClick={() => setActiveModal("delete")}>
                  <DeleteIcon aria-hidden="true" />
                  Delete Post
                </button>
              </div>
            )}
          </aside>
        </div>
        {similarPosts.length > 0 && (
          <section className="similar-posts" aria-labelledby="similar-title">
            <div className="recommended-posts-title">
              <h2 id="similar-title">Similar News</h2>
              <Button onClick={() => navigate('/posts')} btnName="View All News" btnIcon={exploreIcon} />
            </div>
            <div className="recommended-posts-list">
              {similarPosts.map((item) => (
                <PostItem type="list" key={item._id} isLoading={false} userId={userId} post={item} />
              ))}
            </div>
          </section>
        )}

        <Modal
          isOpen={activeModal === "delete"}
          onRequestClose={closeModal}
          contentLabel="Delete post"
          className="modal"
          overlayClassName="overlay"
        >
          <button type="button" className="modal-close" onClick={closeModal} aria-label="Close">
            <ClearIcon aria-hidden="true" />
          </button>
          <h2>Are you sure you want to delete this post?</h2>
          <p>"{post.title}"</p>
          <div className="modal-buttons">
            <Button btnName={isDeleting ? "Deleting…" : "Yes"} onClick={handleDeletePost} isYellow disabled={isDeleting} />
            <Button btnName="No" onClick={closeModal} isYellow />
          </div>
        </Modal>

        <Modal
          isOpen={activeModal === "delete-comment"}
          onRequestClose={closeModal}
          contentLabel="Delete comment"
          className="modal"
          overlayClassName="overlay"
        >
          <button type="button" className="modal-close" onClick={closeModal} aria-label="Close">
            <ClearIcon aria-hidden="true" />
          </button>
          <h2>Delete this comment?</h2>
          <p>Replies to it will be deleted too.</p>
          <div className="modal-buttons">
            <Button btnName="Yes" onClick={handleDeleteComment} isYellow />
            <Button btnName="No" onClick={closeModal} isYellow />
          </div>
        </Modal>

        <Modal
          isOpen={activeModal === "share"}
          onRequestClose={closeModal}
          contentLabel="Share this post"
          className="modal share-modal"
          overlayClassName="overlay"
        >
          <div className="modal-header">
            <h2>Share this post</h2>
            <button type="button" className="modal-close" onClick={closeModal} aria-label="Close">
              <ClearIcon aria-hidden="true" />
            </button>
          </div>

          <div className="share-grid">
            <a href={shareLinks.telegram} target="_blank" rel="noopener noreferrer" className="share-option" onClick={handleSharePost}>
              <TelegramIcon className="tg-icon" aria-hidden="true" />
              <span>Telegram</span>
            </a>
            <a href={shareLinks.whatsapp} target="_blank" rel="noopener noreferrer" className="share-option" onClick={handleSharePost}>
              <WhatsAppIcon className="wa-icon" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a href={shareLinks.gmail} target="_blank" rel="noopener noreferrer" className="share-option" onClick={handleSharePost}>
              <EmailIcon className="mail-icon" aria-hidden="true" />
              <span>Gmail</span>
            </a>
            <button type="button" className="share-option" onClick={copyToClipboard}>
              <ContentCopyIcon aria-hidden="true" />
              <span>Copy Link</span>
            </button>
          </div>
        </Modal>
      </div>
    </article>
  );
};

export default PostDetail;
