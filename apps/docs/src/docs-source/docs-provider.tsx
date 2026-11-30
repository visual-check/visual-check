'use client'

import { RootProvider } from '@fumadocs/base-ui/provider/base'
import { FrameworkProvider } from 'fumadocs-core/framework'
import { useParams, usePathname, useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { DocsLink } from './docs-link'
import { uiStrings } from './ui-strings'

/**
 * What Fumadocs' chrome needs around the docs pages: Next's router with DocsLink for links, static search and
 * Fumadocs' words in sentence case. No image component, so Fumadocs renders a plain `<img>`: its own Next provider
 * would ship next/image. The root layout's ThemeProvider already runs next-themes, so Fumadocs' is off.
 * @public
 */
export function DocsProvider({ children }: { children: ReactNode }) {
  return (
    <FrameworkProvider usePathname={usePathname} useRouter={useRouter} useParams={useParams} Link={DocsLink}>
      <RootProvider
        theme={{ enabled: false }}
        // Deprecated in favour of a dialog of one's own, but this one loads the search engine only when someone
        // searches. The index is the static file the build exports at /api/search.
        search={{ options: { type: 'static' } }}
        i18n={{ translations: uiStrings }}
      >
        {children}
      </RootProvider>
    </FrameworkProvider>
  )
}
