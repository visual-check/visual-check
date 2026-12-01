import { defineVisualCheck } from '@visual-check/storybook'

/**
 * The globals the design system's Storybook declares: `theme`, which `preview.tsx` starts at `light` and the theme
 * decorator puts on `<html>`.
 */
interface Globals {
  /**
   * The design system's theme.
   */
  theme: 'light' | 'dark'
}

/**
 * Writes `parameters.visualCheck` for the design system's Storybook. Its one mode, `dark`, sets the `theme` global, so
 * each story is captured in the light theme by default and once more in the dark one.
 *
 * @public
 */
export const visualCheck = defineVisualCheck<Globals>()({
  modes: {
    dark: { globals: { theme: 'dark' } },
  },
})
