import type { Decorator, Preview } from '@storybook/react-vite'
import { withPackageManager } from '@visual-check/design-system/storybook/package-manager'
import { themeGlobalType, withTheme } from '@visual-check/design-system/storybook/theme'
import './preview.css'
import { visualCheck } from './visual-check'

/**
 * Marks `<html>` as the site's head script does for a reader who asked for reduced motion, without its timers, so
 * every story is still:
 *
 * - no `data-motion`, so every demo scene's stage shows its end state and its scene never plays on its own;
 * - `data-tabs="wait"`, so the tabs show and one panel at a time, as from the site's first paint. The tabs island
 *   says `ready` once it runs, which looks the same.
 */
const withHeadScriptMarks: Decorator = (Story) => {
  const root = document.documentElement

  root.removeAttribute('data-motion')
  root.dataset.tabs = 'wait'

  return <Story />
}

/**
 * The docs site's Storybook. The theme global and its decorator, and the package manager's, are the design system's
 * own, so both Storybooks switch themes and package managers the same way. visual-check captures every story in the
 * light theme at its default width, in the `dark` mode and in the `phone` mode.
 */
const preview: Preview = {
  globalTypes: { theme: themeGlobalType },
  initialGlobals: { theme: 'light' },
  decorators: [withTheme, withPackageManager, withHeadScriptMarks],
  parameters: {
    layout: 'fullscreen',
    ...visualCheck({ modes: ['dark', 'phone'] }),
  },
}

export default preview
