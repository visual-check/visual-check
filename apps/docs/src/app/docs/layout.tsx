import { DocsLayout } from '@fumadocs/base-ui/layouts/spacious'
import type { ReactNode } from 'react'
import { DocsProvider } from '../../docs-source/docs-provider'
import { layoutOptions } from '../../docs-source/layout-options'
import { source } from '../../docs-source/source'
import './fumadocs.css'

// The docs' chrome: Fumadocs' Spacious layout.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsProvider>
      <DocsLayout tree={source.getPageTree()} {...layoutOptions}>
        {children}
      </DocsLayout>
    </DocsProvider>
  )
}
