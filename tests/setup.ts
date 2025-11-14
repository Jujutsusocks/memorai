import '@testing-library/jest-dom';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});

const matchMedia = {
  matches: false,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
};

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    ...matchMedia,
    media: query,
  }),
});
