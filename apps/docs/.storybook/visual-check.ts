import { darkMode, type Globals } from '@visual-check/design-system/storybook/theme'
import { defineVisualCheck } from '@visual-check/storybook'

/**
 * Writes `parameters.visualCheck` for the docs site's Storybook, with its two modes:
 *
 * - `dark` is the design system's theme mode, so a story is captured in the light theme by default and once more in
 *   the dark one.
 * - `phone` is a 390 × 844 viewport at scale 2, with touch, the width the landing page is checked at on a phone.
 *
 * @public
 */
export const visualCheck = defineVisualCheck<Globals>()({
  modes: {
    dark: darkMode,
    phone: { viewport: { width: 390, height: 844, deviceScaleFactor: 2, touch: true } },
  },
})
