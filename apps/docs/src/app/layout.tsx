import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { preload } from 'react-dom'
import { ThemeProvider } from '../design-system/theme-provider'
import '../design-system/site.css'

export const metadata: Metadata = {
  title: 'visual-check',
  description: 'Visual regression checks for Storybook.',
}

// The faces of the first screen's heading and text. The bundler gives these the same URLs as site.css. A
// deployment ID (`?dpl=` on asset URLs) would make them differ, which the prerendered-pages test catches.
const firstScreenFonts = [
  new URL('../design-system/fonts/BricolageGrotesque-Variable.woff2', import.meta.url),
  new URL('../design-system/fonts/AtkinsonHyperlegibleNext-Variable.woff2', import.meta.url),
]

export default function RootLayout({ children }: { children: ReactNode }) {
  for (const font of firstScreenFonts) {
    preload(font.pathname, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  }

  return (
    <html lang="en-GB" suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="sr-only rounded-md border border-strong bg-raised text-primary type-ui focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
