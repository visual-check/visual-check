import { defineConfig } from 'vitest/config'

// Unit tests sit beside the code.
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
