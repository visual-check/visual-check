'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ReactNode } from 'react'

/**
 * Light, dark or the system's choice (next-themes' default), with `color-scheme` to match. Sets both
 * `class="dark"` (Tailwind's `dark:`, Fumadocs) and `data-theme` (tokens.css) on `<html>`, so every
 * stylesheet follows one source.
 * @public
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider disableTransitionOnChange attribute={['class', 'data-theme']}>
      {children}
    </NextThemesProvider>
  )
}
