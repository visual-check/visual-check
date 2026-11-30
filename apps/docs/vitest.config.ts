import { defineConfig } from 'vitest/config'

// Unit tests: beside the code, and the scripts' tests in test/. The prerendered-pages test needs a build: it has its own
// config.
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'test/*.test.ts'],
    exclude: ['test/prerendered-pages.test.ts', '**/node_modules/**'],
  },
})
