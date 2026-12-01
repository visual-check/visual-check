import type { Decorator } from '@storybook/react-vite'
import { ThemeProvider } from 'next-themes'

// Where these stories' next-themes keeps its theme. It is cleared before each render, so no choice carries over.
const storageKey = 'visual-check-storybook-theme'

/**
 * Gives a story next-themes' context, held to the toolbar's `theme` global: the stored choice is cleared, the system
 * preference is ignored and the global is the default and forced theme, so `resolvedTheme` is the global. A new
 * provider mounts for each theme. A press of the toggle sets the provider's theme, so `resolvedTheme` and the toggle's
 * name flip, while `forcedTheme` keeps `<html>` on the global's theme; the flip lasts until the global changes. The
 * toolbar switches the theme.
 */
export const withThemeContext: Decorator = (Story, context) => {
  const theme = context.globals.theme === 'dark' ? 'dark' : 'light'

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
    >
      <Story />
    </ThemeProvider>
  )
}
