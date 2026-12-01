import { defineConfig } from 'vitest/config'

// Unit tests sit beside the code. Vitest empties CSS imports unless told otherwise; the foundations read tokens.css's
// text (`?raw`), so it keeps that file.
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    css: { include: [/tokens\.css/] },
  },
})
