import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Builds the site once with Astro before the tests run (see tests/build.ts).
    globalSetup: './tests/build.ts',
  },
});
