import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from './baseQuery.js';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
  endpoints: (builder) => ({
    registerUser: builder.mutation({
      query: (user) => ({ url: '/auth/registration', method: 'POST', body: user }),
    }),
    login: builder.mutation({
      query: (user) => ({ url: '/auth/login', method: 'POST', body: user }),
    }),
    getProfile: builder.query({
      query: () => '/auth/profile',
    }),
    getUser: builder.query({
      query: (userId) => `/auth/users/${userId}`,
    }),
  }),
});

export const { useRegisterUserMutation, useLoginMutation, useGetProfileQuery, useGetUserQuery } = authApi;
