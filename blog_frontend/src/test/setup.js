import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

const isBrowserLike = typeof window !== 'undefined';

afterEach(() => {
  if (!isBrowserLike) return;
  cleanup();
  window.localStorage.clear();
});

if (isBrowserLike && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  });
}
