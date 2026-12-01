import { defineConfig } from 'vitest/config'

// Unit tests, beside the code. test/prerendered-pages.test.ts needs a build: it has its own config.
export default defineConfig({
  // The @/ alias, from tsconfig.json's paths.
  resolve: { tsconfigPaths: true },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
