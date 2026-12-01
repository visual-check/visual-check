import type { Preview } from '@storybook/react-vite'
import { withPackageManager } from '../storybook/package-manager'
import { themeGlobalType, withTheme } from '../storybook/theme'
import { visualCheck } from './visual-check'
import './preview.css'

/**
 * The design system's Storybook. Its theme global and decorators live beside the code they serve, so the docs app's
 * Storybook takes the same ones through the package's `./storybook/*` exports. visual-check captures every story in
 * the light theme and in the `dark` mode.
 */
const preview: Preview = {
  globalTypes: { theme: themeGlobalType },
  initialGlobals: { theme: 'light' },
  decorators: [withTheme, withPackageManager],
  parameters: {
    layout: 'padded',
    ...visualCheck({ modes: ['dark'] }),
  },
}

export default preview
