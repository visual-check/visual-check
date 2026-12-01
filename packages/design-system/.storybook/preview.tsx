import type { Preview } from '@storybook/react-vite'
import { withPackageManager } from '../storybook/package-manager'
import { themeGlobalType, withTheme } from '../storybook/theme'
import './preview.css'

/**
 * The design system's Storybook. Its theme global and decorators live beside the code they serve, so the docs app's
 * Storybook takes the same ones through the package's `./storybook/*` exports.
 */
const preview: Preview = {
  globalTypes: { theme: themeGlobalType },
  initialGlobals: { theme: 'light' },
  decorators: [withTheme, withPackageManager],
  parameters: {
    layout: 'padded',
  },
}

export default preview
