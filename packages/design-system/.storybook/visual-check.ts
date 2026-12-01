import { defineVisualCheck } from '@visual-check/storybook'
import { darkMode, type Globals } from '../storybook/theme'

/**
 * Writes `parameters.visualCheck` for the design system's Storybook. Its one mode is the theme's `dark` mode, so each
 * story is captured in the light theme by default and once more in the dark one.
 *
 * @public
 */
export const visualCheck = defineVisualCheck<Globals>()({
  modes: {
    dark: darkMode,
  },
})
