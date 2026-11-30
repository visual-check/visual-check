import { defineConfig } from 'vitest/config'

// Unit tests, beside the code. The prerendered-pages test needs a build: it has its own config.
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
