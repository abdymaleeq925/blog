import { createSlice } from '@reduxjs/toolkit';

const hasStoredToken = () => {
  try {
    return Boolean(window.localStorage.getItem('token'));
  } catch {
    return false;
  }
};

export const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isLoggedIn: false,
    // true while a saved token is being verified, so protected pages don't redirect too early
    isChecking: hasStoredToken(),
    data: null,
  },
  reducers: {
    setAuthState: (state, action) => {
      state.isLoggedIn = action.payload.isLoggedIn;
      state.data = action.payload.data;
      state.isChecking = false;
    },
    setLogOut: (state) => {
      state.isLoggedIn = false;
      state.data = null;
      state.isChecking = false;
    },
  },
});

export const { setAuthState, setLogOut } = authSlice.actions;

export default authSlice.reducer;
