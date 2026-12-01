import mongoose from 'mongoose';

import Post from '../models/Post.js';
import { Comment } from '../models/Comment.js';

/** Only public user fields ever leave the server (no e-mail, no password hash). */
const PUBLIC_USER = 'fullName avatarUrl';
const LIKE_USER = 'fullName';
const REPLY_DEPTH = 6;

const replyPopulate = (depth) => {
  const populate = [
    { path: 'user', select: PUBLIC_USER },
    { path: 'likes', select: LIKE_USER },
  ];
  if (depth > 0) populate.push({ path: 'replies', populate: replyPopulate(depth - 1) });
  return populate;
};

const FULL_POST_POPULATE = [
  { path: 'user', select: PUBLIC_USER },
  { path: 'likes', select: LIKE_USER },
  { path: 'shares', select: LIKE_USER },
  { path: 'comments.user', select: PUBLIC_USER },
  { path: 'comments.likes', select: LIKE_USER },
  { path: 'comments.replies', populate: replyPopulate(REPLY_DEPTH) },
];

const findFullPost = (postId) => Post.findById(postId).populate(FULL_POST_POPULATE);

const isValidId = (id) => mongoose.isValidObjectId(id);
const sameId = (a, b) => String(a) === String(b);

const notFound = (response, message = 'Post not found') => response.status(404).json({ message });
const forbidden = (response) => response.status(403).json({ message: 'You can only change your own content' });
const serverError = (response, label, error) => {
  console.error(`${label}:`, error);
  return response.status(500).json({ message: `${label} failed` });
};

/** Deletes a reply document and all of its nested replies. */
const deleteRepliesRecursively = async (replyIds) => {
  if (!replyIds?.length) return;
  const replies = await Comment.find({ _id: { $in: replyIds } }).select('replies').lean();
  await deleteRepliesRecursively(replies.flatMap((reply) => reply.replies));
  await Comment.deleteMany({ _id: { $in: replyIds } });
};

export const create = async (request, response) => {
  try {
    const post = await Post.create({
      title: request.body.title,
      text: request.body.text,
      description: request.body.description,
      category: request.body.category,
      imageUrl: request.body.imageUrl,
      user: request.userId,
      shares: [],
    });
    return response.status(201).json(post);
  } catch (error) {
    return serverError(response, 'Create post', error);
  }
};

export const getAll = async (request, response) => {
  try {
    const limit = Math.min(Number(request.query.limit) || 0, 100);
    const page = Math.max(Number(request.query.page) || 1, 1);

    let query = Post.find()
      .sort({ createdAt: 1 })
      .populate('user', PUBLIC_USER)
      .populate('likes', LIKE_USER)
      .populate('shares', LIKE_USER)
      .lean();
    if (limit) query = query.skip((page - 1) * limit).limit(limit);

    const [posts, total] = await Promise.all([query, Post.countDocuments()]);
    return response.json({ posts, total });
  } catch (error) {
    return serverError(response, 'Fetch posts', error);
  }
};

export const getOne = async (request, response) => {
  const { id } = request.params;
  if (!isValidId(id)) return notFound(response);
  try {
    const post = await findFullPost(id);
    if (!post) return notFound(response);
    return response.json(post);
  } catch (error) {
    return serverError(response, 'Fetch post', error);
  }
};

/** Counts a view. Called once per page open, not on every refetch. */
export const addView = async (request, response) => {
  const { id } = request.params;
  if (!isValidId(id)) return notFound(response);
  try {
    const post = await Post.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } }, { new: true }).select('viewsCount');
    if (!post) return notFound(response);
    return response.json({ viewsCount: post.viewsCount });
  } catch (error) {
    return serverError(response, 'Count view', error);
  }
};

export const update = async (request, response) => {
  const { id } = request.params;
  if (!isValidId(id)) return notFound(response);
  try {
    const post = await Post.findById(id).select('user');
    if (!post) return notFound(response);
    if (!sameId(post.user, request.userId)) return forbidden(response);

    await Post.updateOne(
      { _id: id },
      {
        title: request.body.title,
        text: request.body.text,
        description: request.body.description,
        category: request.body.category,
        imageUrl: request.body.imageUrl,
      }
    );
    return response.json({ success: true });
  } catch (error) {
    return serverError(response, 'Update post', error);
  }
};

export const remove = async (request, response) => {
  const { id } = request.params;
  if (!isValidId(id)) return notFound(response);
  try {
    const post = await Post.findById(id).select('user comments.replies');
    if (!post) return notFound(response);
    if (!sameId(post.user, request.userId)) return forbidden(response);

    await deleteRepliesRecursively(post.comments.flatMap((comment) => comment.replies));
    await Post.deleteOne({ _id: id });
    return response.json({ success: true });
  } catch (error) {
    return serverError(response, 'Delete post', error);
  }
};

export const likeTogglePost = async (request, response) => {
  const { postId } = request.params;
  if (!isValidId(postId)) return notFound(response);
  try {
    const update = request.body.state
      ? { $addToSet: { likes: request.userId } }
      : { $pull: { likes: request.userId } };

    const post = await Post.findByIdAndUpdate(postId, update, { new: true }).populate('likes', LIKE_USER);
    if (!post) return notFound(response);
    return response.json(post);
  } catch (error) {
    return serverError(response, 'Like post', error);
  }
};

export const shareTogglePost = async (request, response) => {
  const { postId } = request.params;
  if (!isValidId(postId)) return notFound(response);
  try {
    const update = request.userId
      ? { $addToSet: { shares: request.userId } }
      : { $inc: { anonSharesCount: 1 } };

    const post = await Post.findByIdAndUpdate(postId, update, { new: true })
      .select('shares anonSharesCount')
      .populate('shares', LIKE_USER);
    if (!post) return notFound(response);
    return response.json(post);
  } catch (error) {
    return serverError(response, 'Share post', error);
  }
};

/** Adds a top-level comment (booleanState: true) or deletes your own (booleanState: false). */
export const toggleComment = async (request, response) => {
  const { postId } = request.params;
  const { commentText, booleanState, commentId } = request.body;
  if (!isValidId(postId)) return notFound(response);

  try {
    if (booleanState) {
      const result = await Post.updateOne(
        { _id: postId },
        { $push: { comments: { user: request.userId, text: commentText } } }
      );
      if (!result.matchedCount) return notFound(response);
    } else {
      if (!isValidId(commentId)) return notFound(response, 'Comment not found');
      const post = await Post.findById(postId).select('comments');
      if (!post) return notFound(response);
      const comment = post.comments.id(commentId);
      if (!comment) return notFound(response, 'Comment not found');
      if (!sameId(comment.user, request.userId)) return forbidden(response);

      await deleteRepliesRecursively(comment.replies);
      await Post.updateOne({ _id: postId }, { $pull: { comments: { _id: commentId } } });
    }

    return response.json(await findFullPost(postId));
  } catch (error) {
    return serverError(response, 'Comment', error);
  }
};

export const likeToggleComment = async (request, response) => {
  const { postId, commentId } = request.params;
  const { booleanState, parentComment } = request.body;
  if (!isValidId(postId) || !isValidId(commentId)) return notFound(response, 'Post or comment not found');

  try {
    let result;
    if (parentComment) {
      const update = booleanState
        ? { $addToSet: { likes: request.userId } }
        : { $pull: { likes: request.userId } };
      result = await Comment.findByIdAndUpdate(commentId, update, { new: true }).populate('likes', LIKE_USER);
    } else {
      const update = booleanState
        ? { $addToSet: { 'comments.$.likes': request.userId } }
        : { $pull: { 'comments.$.likes': request.userId } };
      result = await Post.findOneAndUpdate({ _id: postId, 'comments._id': commentId }, update, { new: true })
        .select('comments')
        .populate('comments.likes', LIKE_USER);
    }

    if (!result) return notFound(response, 'Post or comment not found');
    return response.json(result);
  } catch (error) {
    return serverError(response, 'Like comment', error);
  }
};

/**
 * Adds a reply to a comment or deletes your own reply.
 * - commentId: the comment being replied to (top-level or nested)
 * - replyId:   when replying to / deleting a nested reply, its id
 * Top-level comments live inside the post document, replies are separate Comment documents.
 */
export const replyToggleComment = async (request, response) => {
  const { postId, commentId } = request.params;
  const { commentText, booleanState, replyId } = request.body;
  const targetId = replyId || commentId;
  if (!isValidId(postId) || !isValidId(targetId)) return notFound(response, 'Comment not found');

  try {
    const post = await Post.findById(postId).select('comments');
    if (!post) return notFound(response);

    const isTopLevel = (id) => Boolean(post.comments.id(id));

    if (booleanState) {
      const parentIsTopLevel = isTopLevel(targetId);
      if (!parentIsTopLevel && !(await Comment.exists({ _id: targetId }))) {
        return notFound(response, 'Comment not found');
      }

      const reply = await Comment.create({
        user: request.userId,
        text: commentText,
        parentCommentId: targetId,
      });

      if (parentIsTopLevel) {
        await Post.updateOne({ _id: postId, 'comments._id': targetId }, { $push: { 'comments.$.replies': reply._id } });
      } else {
        await Comment.updateOne({ _id: targetId }, { $push: { replies: reply._id } });
      }
    } else {
      const reply = await Comment.findById(targetId);
      if (!reply) return notFound(response, 'Comment not found');
      if (!sameId(reply.user, request.userId)) return forbidden(response);

      await deleteRepliesRecursively([reply._id]);
      if (isTopLevel(reply.parentCommentId)) {
        await Post.updateOne(
          { _id: postId, 'comments._id': reply.parentCommentId },
          { $pull: { 'comments.$.replies': reply._id } }
        );
      } else {
        await Comment.updateOne({ _id: reply.parentCommentId }, { $pull: { replies: reply._id } });
      }
    }

    return response.json(await findFullPost(postId));
  } catch (error) {
    return serverError(response, 'Reply', error);
  }
};
