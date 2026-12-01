import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from './baseQuery.js';

/**
 * The server identifies the user by the JWT, so requests no longer send a userId.
 */
export const postsApi = createApi({
  reducerPath: 'postsApi',
  baseQuery,
  tagTypes: ['Post', 'Posts'],
  endpoints: (builder) => ({
    getPosts: builder.query({
      query: () => '/posts',
      providesTags: (result) =>
        result ? [...result.posts.map(({ _id }) => ({ type: 'Post', id: _id })), 'Posts'] : ['Posts'],
    }),
    getOnePost: builder.query({
      query: (id) => `/post/${id}`,
      providesTags: (result, error, id) => [{ type: 'Post', id }],
    }),
    addView: builder.mutation({
      query: (id) => ({ url: `/post/${id}/view`, method: 'POST' }),
    }),
    uploadImage: builder.mutation({
      query: (image) => ({ url: '/upload', method: 'POST', body: image }),
    }),
    createPost: builder.mutation({
      query: (post) => ({ url: '/post/create', method: 'POST', body: post }),
      invalidatesTags: ['Posts'],
    }),
    removePost: builder.mutation({
      query: (id) => ({ url: `/post/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [{ type: 'Post', id }, 'Posts'],
    }),
    editPost: builder.mutation({
      query: ({ id, fields }) => ({ url: `/post/${id}`, method: 'PATCH', body: fields }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Post', id }, 'Posts'],
    }),
    likeTogglePost: builder.mutation({
      query: ({ postId, state }) => ({ url: `/post/${postId}/likeToggle`, method: 'PATCH', body: { state } }),
      invalidatesTags: (result, error, { postId }) => [{ type: 'Post', id: postId }],
    }),
    shareTogglePost: builder.mutation({
      query: ({ postId }) => ({ url: `/post/${postId}/shareToggle`, method: 'PATCH', body: {} }),
    }),
    toggleComment: builder.mutation({
      query: ({ postId, commentText, booleanState, commentId }) => ({
        url: `/post/${postId}/toggleComment`,
        method: 'PATCH',
        body: { commentText, booleanState, commentId },
      }),
      invalidatesTags: (result, error, { postId }) => [{ type: 'Post', id: postId }],
    }),
    likeToggleComment: builder.mutation({
      query: ({ postId, commentId, booleanState, parentComment }) => ({
        url: `/post/${postId}/comment/${commentId}/likeToggleComment`,
        method: 'PATCH',
        body: { booleanState, parentComment },
      }),
      invalidatesTags: (result, error, { postId }) => [{ type: 'Post', id: postId }],
    }),
    replyToggleComment: builder.mutation({
      query: ({ postId, commentId, commentText, booleanState, replyId }) => ({
        url: `/post/${postId}/comment/${commentId}/replyToggle`,
        method: 'PATCH',
        body: { commentText, booleanState, replyId },
      }),
      invalidatesTags: (result, error, { postId }) => [{ type: 'Post', id: postId }],
    }),
  }),
});

export const {
  useGetPostsQuery,
  useGetOnePostQuery,
  useAddViewMutation,
  useUploadImageMutation,
  useCreatePostMutation,
  useRemovePostMutation,
  useEditPostMutation,
  useLikeTogglePostMutation,
  useShareTogglePostMutation,
  useToggleCommentMutation,
  useLikeToggleCommentMutation,
  useReplyToggleCommentMutation,
} = postsApi;
