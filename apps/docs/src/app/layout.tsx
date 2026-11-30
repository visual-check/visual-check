import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { preload } from 'react-dom'
import { packageManagerScript } from '@/design-system/package-manager-script'
import { ThemeProvider } from '@/design-system/theme-provider'
import { motionScript } from '@/landing/scenes/motion-script'
import { tabsScript } from '@/landing/tabs-script'
import { robotsMeta } from '@/site-metadata/indexing'
import { siteDescription, siteName, siteTitle, siteUrl } from '@/site-metadata/site'
import '@/design-system/site.css'

// What every page shares. Next replaces each key a page sets, whole, so:
// - the canonical address is in each page's metadata: here, a page that forgot its own would point at the home page;
// - pages don't set `openGraph` or `twitter`: theirs would drop these fields and the image. Both take the page's title
//   and description. No `og:url` either, as every page would inherit one; the canonical link names the address.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: `%s · ${siteName}` },
  description: siteDescription,
  applicationName: siteName,
  openGraph: { type: 'website', siteName, locale: 'en_GB' },
  twitter: { card: 'summary_large_image' },
  robots: robotsMeta(process.env.VERCEL_ENV),
  formatDetection: { telephone: false },
}

// The faces of the first screen's heading, text and code. The bundler gives these the same URLs as site.css. A
// deployment ID (`?dpl=` on asset URLs) would make them differ, which the prerendered-pages test catches.
const firstScreenFonts = [
  new URL('../design-system/fonts/BricolageGrotesque-Variable.woff2', import.meta.url),
  new URL('../design-system/fonts/AtkinsonHyperlegibleNext-Variable.woff2', import.meta.url),
  new URL('../design-system/fonts/AtkinsonHyperlegibleMono-Variable.woff2', import.meta.url),
]

export default function RootLayout({ children }: { children: ReactNode }) {
  for (const font of firstScreenFonts) {
    preload(font.pathname, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  }

  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        {/* Before the first paint: hide the demo scenes until they rewind, show one tab panel at a time, and show the
        reader's package manager. */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant scripts that must run before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: `${motionScript};${tabsScript};${packageManagerScript}` }} />
      </head>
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
