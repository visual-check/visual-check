import { firstScreenFonts } from '@visual-check/design-system/font-urls'
import { packageManagerScript } from '@visual-check/design-system/package-manager-script'
import { ThemeProvider } from '@visual-check/design-system/theme-provider'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { preload } from 'react-dom'
import { CopyEventsIsland } from '@/analytics/copy-events/copy-events-island'
import { motionScript } from '@/landing/scenes/runtime/motion-script'
import { tabsScript } from '@/landing/tabs-island/tabs-script'
import { ConsentBar } from '@/site-chrome/consent-bar/consent-bar'
import { CookieSettings } from '@/site-chrome/cookie-settings/cookie-settings'
import { robotsMeta } from '@/site-metadata/indexing/indexing'
import { siteDescription, siteName, siteTitle, siteUrl } from '@/site-metadata/site/site'
import './site.css'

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
        {/* First in the focus order after the skip link. Hidden until PostHog runs and the visitor hasn't chosen. */}
        <ConsentBar />
        <ThemeProvider>{children}</ThemeProvider>
        <CookieSettings />
        <CopyEventsIsland />
      </body>
    </html>
  )
}
