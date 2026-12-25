import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['tests/**/*.test.js'],
    globalSetup: './tests/globalSetup.mjs',
    testTimeout: 15000,
    hookTimeout: 30000,
  },
});
