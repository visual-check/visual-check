'use client'

import { useSidebar } from '@fumadocs/base-ui/components/sidebar/base'
import { useTreeContext, useTreePath } from '@fumadocs/base-ui/contexts/tree'
import { usePathname } from 'fumadocs-core/framework'
import { useOnChange } from 'fumadocs-core/utils/use-on-change'
import { useState } from 'react'
import { SidebarTabBar } from './sidebar-tab-bar'
import { type TabLink, tabLinks, withPressedTab } from './tab-links'

/**
 * The docs sidebar's tab bar (`SidebarTabBar`) over Fumadocs' page tree: a tab per root folder, the current page's tab
 * current. A pressed tab becomes current at once, so the pill slides while the next page loads; the list under it
 * changes with the page. On phones the drawer stays open across that navigation, on the new tab's list.
 * @public
 */
export function SidebarTabs() {
  const { full } = useTreeContext()
  const path = useTreePath()
  const pathname = usePathname()
  const { closeOnRedirect } = useSidebar()
  // The address of the tab pressed on this page. Once the page changes the press is spent and forgotten, in the same
  // render, so going back to the page it was made on doesn't bring it back.
  const [pressedUrl, setPressedUrl] = useState<string | null>(null)

  useOnChange(pathname, () => setPressedUrl(null))

  function choose(tab: TabLink) {
    // Fumadocs closes the phone drawer when the address changes, unless told not to, once. A tab whose first page is
    // this one changes no address, so it leaves that alone.
    if (tab.url !== pathname) {
      closeOnRedirect.current = false
    }

    setPressedUrl(tab.url)
  }

  return <SidebarTabBar tabs={withPressedTab(tabLinks(full, path, pathname), pressedUrl)} onChoose={choose} />
}
