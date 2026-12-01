import { defineVisualCheck } from '@visual-check/storybook'

/**
 * The globals the docs site's Storybook declares: `theme`, which `preview.tsx` starts at `light` and the design
 * system's theme decorator puts on `<html>`.
 */
interface Globals {
  /**
   * The site's theme.
   */
  theme: 'light' | 'dark'
}

/**
 * Writes `parameters.visualCheck` for the docs site's Storybook, with its two modes:
 *
 * - `dark` sets the `theme` global, so a story is captured in the light theme by default and once more in the dark
 *   one.
 * - `phone` is a 390 × 844 viewport at scale 2, with touch, the width the landing page is checked at on a phone.
 *
 * @public
 */
export const visualCheck = defineVisualCheck<Globals>()({
  modes: {
    dark: { globals: { theme: 'dark' } },
    phone: { viewport: { width: 390, height: 844, deviceScaleFactor: 2, touch: true } },
  },
})
