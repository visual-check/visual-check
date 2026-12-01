import type { Decorator, Preview } from '@storybook/react-vite'
import { ThemeProvider } from 'next-themes'

/**
 * The themes the `theme` global switches between.
 */
type Theme = 'light' | 'dark'

/**
 * The globals a Storybook built on the design system declares, for visual-check's modes: `theme`, which
 * `themePreview` starts at `light` and puts on `<html>`.
 * @public
 */
export interface Globals {
  /**
   * The design system's theme.
   */
  theme: Theme
}

// The rule that holds every transition still while the theme changes, as next-themes' `disableTransitionOnChange`
// does, so colours switch at once instead of fading.
const noTransitions = '*,*::before,*::after{transition:none!important}'

// Where these stories' next-themes keeps its theme. It is cleared before each render, so no choice carries over.
const storageKey = 'visual-check-storybook-theme'

// next-themes renders its head script inside the provider. In an app the server renders it, but a story renders on the
// client, where React warns about a script tag it won't run. A JSON script is data, so React renders it without the
// warning, and `withTheme` has already put the theme on `<html>`.
const inertScript = { type: 'application/json' }

/**
 * The `theme` global's definition for a Storybook's `globalTypes`: light or dark, from the toolbar.
 */
const themeGlobalType: NonNullable<Preview['globalTypes']>[string] = {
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
}

/**
 * The theme the `theme` global names, light unless it says dark.
 */
function themeOf(globals: Record<string, unknown>): Theme {
  return globals.theme === 'dark' ? 'dark' : 'light'
}

/**
 * Puts the theme on `<html>` the way next-themes does in an app: `class="dark"` for Tailwind's `dark:` variant,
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
 * A Storybook's global decorator: applies the `theme` global before the story renders, so a story that reads a token's
 * value reads the theme's.
 */
const withTheme: Decorator = (Story, context) => {
  applyTheme(themeOf(context.globals))

  return <Story />
}

/**
 * The theme's part of a Storybook's preview: the `theme` global in the toolbar, light at first, and the decorator that
 * puts it on `<html>`. A preview spreads it and lists its own decorators after `themePreview.decorators`.
 * @public
 */
export const themePreview = {
  globalTypes: { theme: themeGlobalType },
  initialGlobals: { theme: 'light' } satisfies Globals,
  decorators: [withTheme],
} satisfies Partial<Preview>

/**
 * visual-check's `dark` mode, for `defineVisualCheck<Globals>()`: it sets the `theme` global, so a story is captured
 * in the light theme by default and once more in the dark one.
 * @public
 */
export const darkMode: { globals: Globals } = { globals: { theme: 'dark' } }

/**
 * Gives a story next-themes' context, held to the toolbar's `theme` global: the stored choice is cleared, the system
 * preference is ignored and the global is the default and forced theme, so `resolvedTheme` is the global. A new
 * provider mounts for each theme. A press of the toggle sets the provider's theme, so `resolvedTheme` and the toggle's
 * name flip, while `forcedTheme` keeps `<html>` on the global's theme; the flip lasts until the global changes. The
 * toolbar switches the theme.
 * @public
 */
export const withThemeContext: Decorator = (Story, context) => {
  const theme = themeOf(context.globals)

  try {
    localStorage.removeItem(storageKey)
  } catch {
    // Without storage, next-themes falls back to the default theme anyway.
  }

  return (
    <ThemeProvider
      key={theme}
      attribute={['class', 'data-theme']}
      enableSystem={false}
      defaultTheme={theme}
      forcedTheme={theme}
      storageKey={storageKey}
      disableTransitionOnChange
      scriptProps={inertScript}
    >
      <Story />
    </ThemeProvider>
  )
}
