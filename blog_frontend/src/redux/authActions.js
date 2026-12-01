import { setAuthState, setLogOut } from './authSlice';
import { authApi } from '../services/authApi';

/**
 * Login/logout in one place. Both clear the cached /auth/profile response,
 * otherwise the previous account's profile is reused after switching accounts.
 */
export const logIn = (user) => (dispatch) => {
  window.localStorage.setItem('token', user.token);
  dispatch(authApi.util.resetApiState());
  dispatch(setAuthState({ isLoggedIn: true, data: user }));
};

export const logOut = () => (dispatch) => {
  window.localStorage.removeItem('token');
  dispatch(authApi.util.resetApiState());
  dispatch(setLogOut());
};
