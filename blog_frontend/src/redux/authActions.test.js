import { describe, it, expect, vi, afterEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

import authReducer from './authSlice';
import { logIn, logOut } from './authActions';
import { authApi } from '../services/authApi';

const makeStore = () =>
  configureStore({
    reducer: { auth: authReducer, [authApi.reducerPath]: authApi.reducer },
    middleware: (getDefault) => getDefault().concat(authApi.middleware),
  });

/** Fake /auth/profile that answers with whoever owns the current token. */
const mockProfileApi = () =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (request) => {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    const user = token === 'token-a' ? { _id: 'a', fullName: 'User A' } : { _id: 'b', fullName: 'User B' };
    return new Response(JSON.stringify(user), { status: 200, headers: { 'Content-Type': 'application/json' } });
  });

describe('switching accounts', () => {
  afterEach(() => vi.restoreAllMocks());

  it('does not reuse the previous account’s cached profile', async () => {
    mockProfileApi();
    const store = makeStore();

    store.dispatch(logIn({ _id: 'a', fullName: 'User A', token: 'token-a' }));
    await store.dispatch(authApi.endpoints.getProfile.initiate());
    expect(authApi.endpoints.getProfile.select()(store.getState()).data.fullName).toBe('User A');

    store.dispatch(logOut());
    expect(store.getState().auth.data).toBeNull();
    expect(authApi.endpoints.getProfile.select()(store.getState()).data).toBeUndefined();
    expect(window.localStorage.getItem('token')).toBeNull();

    store.dispatch(logIn({ _id: 'b', fullName: 'User B', token: 'token-b' }));
    expect(store.getState().auth.data.fullName).toBe('User B');
    const profile = await store.dispatch(authApi.endpoints.getProfile.initiate());
    expect(profile.data.fullName).toBe('User B');
  });
});
