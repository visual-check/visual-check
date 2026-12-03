import { getLayoutTabs, isLayoutTabActive } from '@fumadocs/base-ui/layouts/shared'
import type * as PageTree from 'fumadocs-core/page-tree'

/**
 * One of the docs sidebar's tabs: a root folder of the page tree, as a link to its first page.
 * @public
 */
export interface TabLink {
  /**
   * The folder's title, the tab's label: "Guides" or "Reference".
   */
  title: string
  /**
   * The address of the folder's first page, where the tab leads.
   */
  url: string
  /**
   * Whether the current page is in the folder.
   */
  current: boolean
}

/**
 * The sidebar's tabs, one per root folder of `tree`, in order, each current when the page at `pathname`, whose place
 * in the tree is `path`, is in its folder. Fumadocs' own tab menu decides the same way (`getLayoutTabs`,
 * `isLayoutTabActive`).
 * @public
 */
export function tabLinks(tree: PageTree.Root, path: PageTree.Node[], pathname: string): TabLink[] {
  return getLayoutTabs(tree, { transform: (option) => option }).map((tab) => ({
    title: String(tab.title),
    url: tab.url,
    current: isLayoutTabActive(tab, path, pathname),
  }))
}

/**
 * The tabs with the one at `pressedUrl` current in place of the page's own, so a pressed tab shows as current while its
 * page loads. With no pressed tab (`null`) they stay as they are.
 * @public
 */
export function withPressedTab(tabs: TabLink[], pressedUrl: string | null): TabLink[] {
  if (pressedUrl === null) {
    return tabs
  }

  return tabs.map((tab) => ({ ...tab, current: tab.url === pressedUrl }))
}
