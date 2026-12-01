import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'theme';

/** Saved choice → system preference → dark (the site's original look). */
export const getInitialTheme = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

export const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    value: getInitialTheme(),
  },
  reducers: {
    toggleTheme: (state) => {
      state.value = state.value === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(STORAGE_KEY, state.value);
      } catch {
        // storage unavailable (private mode) — keep the choice in memory only
      }
    },
  },
});

export const { toggleTheme } = themeSlice.actions;

export default themeSlice.reducer;
