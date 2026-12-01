'use client'

import { RootProvider } from '@fumadocs/base-ui/provider/base'
import { FrameworkProvider } from 'fumadocs-core/framework'
import { useParams, usePathname, useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { DocsLink } from '@/docs-source/docs-link/docs-link'
import { LazySearchDialog } from '@/docs-source/search-dialog/search-dialog'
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
        // The dialog downloads, search engine included, when the reader first opens it. `type: 'static'`, deprecated in
        // favour of a dialog of one's own, has Fumadocs' dialog search in the browser, in the index the build exports
        // at /api/search.
        search={{ SearchDialog: LazySearchDialog, options: { type: 'static' } }}
        i18n={{ translations: uiStrings }}
      >
        {children}
      </RootProvider>
    </FrameworkProvider>
  )
}
