import type { Decorator, Preview } from '@storybook/react-vite'
import type { PackageManager } from '../src/package-manager/package-manager'
import './preview.css'

/**
 * The themes the `theme` global switches between.
 */
type Theme = 'light' | 'dark'

// The rule that holds every transition still while the theme changes, as next-themes' `disableTransitionOnChange`
// does, so colours switch at once instead of fading.
const noTransitions = '*,*::before,*::after{transition:none!important}'

/**
 * Puts the theme on `<html>` the way next-themes does in the docs app: `class="dark"` for Tailwind's `dark:` variant,
 * `data-theme` for tokens.css and `color-scheme` for the browser's own controls. The body takes the page ground from
 * design-system.css, so the canvas around the story is the theme's page too. A change of theme switches every colour
 * at once, without the fades.
 */
function applyTheme(theme: Theme) {
  const root = document.documentElement

  if (root.dataset.theme === theme) {
    return
  }

  const style = document.createElement('style')

  style.textContent = noTransitions
  document.head.append(style)
  root.classList.toggle('dark', theme === 'dark')
  root.classList.toggle('light', theme === 'light')
  root.dataset.theme = theme
  root.style.colorScheme = theme
  // Reading a computed style applies the new colours while the transitions are off.
  window.getComputedStyle(document.body)
  setTimeout(() => style.remove(), 1)
}

/**
 * Applies the `theme` global before the story renders, so a story that reads a token's value reads the theme's.
 */
const withTheme: Decorator = (Story, context) => {
  applyTheme(context.globals.theme === 'dark' ? 'dark' : 'light')

  return <Story />
}

/**
 * Starts every story with the package manager its `packageManager` parameter names, npm unless given, as the head
 * script restores the reader's choice before the first paint. Every command on the page shows that form. A choice made
 * in a picker lasts until the story renders again.
 */
const withPackageManager: Decorator = (Story, context) => {
  const packageManager: PackageManager = context.parameters.packageManager ?? 'npm'

  document.documentElement.dataset.pm = packageManager

  return <Story />
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'The design system’s theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [withTheme, withPackageManager],
  parameters: {
    layout: 'padded',
  },
}

export default preview
