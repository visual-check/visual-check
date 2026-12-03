import { DocsLayout } from '@fumadocs/base-ui/layouts/spacious'
import type { ReactNode } from 'react'
import { DocsProvider } from '@/docs-source/docs-provider/docs-provider'
import { layoutOptions } from '@/docs-source/layout-options/layout-options'
import { source } from '@/docs-source/source/source'
import './fumadocs.css'

// The docs' chrome: Fumadocs' Spacious layout. `tabs={false}` drops Fumadocs' tab menu: the sidebar's own tab bar
// (layout-options.tsx, `SidebarTabs`) replaces it.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsProvider>
      <DocsLayout tree={source.getPageTree()} tabs={false} {...layoutOptions}>
        {children}
      </DocsLayout>
    </DocsProvider>
  )
}
