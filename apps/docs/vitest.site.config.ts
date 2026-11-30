import { defineConfig } from 'vitest/config'

// Tests of the built site: run `next build` first (the Turbo task `test:site` does).
export default defineConfig({
  test: {
    include: ['test/prerendered-pages.test.ts'],
  },
})
