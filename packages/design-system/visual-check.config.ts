import { defineConfig } from '@visual-check/cli'

/**
 * The browser image to run in, when `TEST_STORYBOOK_IMAGE` names one, as in the test Storybooks: CI names the image it
 * pulled or built for this commit's browser package. Otherwise the browser package's own image.
 */
const image = process.env.TEST_STORYBOOK_IMAGE

/**
 * The design system's Storybook: its static build, served on the port `storybook dev` uses (DESIGN.md › Storybook).
 */
export default defineConfig({
  storybooks: {
    'design-system': { url: 'http://127.0.0.1:6007' },
  },
  ...(image ? { image } : {}),
})
