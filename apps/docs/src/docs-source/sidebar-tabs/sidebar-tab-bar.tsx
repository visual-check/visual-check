import Link from 'fumadocs-core/link'
import { isPlainClick } from './plain-click'
import type { TabLink } from './tab-links'

/**
 * The props of {@link SidebarTabBar}.
 * @public
 */
export interface SidebarTabBarProps {
  /**
   * The tabs, in order: Guides, then Reference. At most one is current.
   */
  tabs: TabLink[]
  /**
   * Runs when a tab's link is pressed with a plain primary click, before the navigation. Clicks that open the link
   * elsewhere (a modifier key, another button) or that a handler cancelled leave the page, so they don't run it.
   */
  onChoose?: (tab: TabLink) => void
}

/**
 * The docs sidebar's two tabs, Guides and Reference, at the top of its list: links to each tab's first page, the
 * current one marked `aria-current` and in ink, over a raised pill that slides to it (`transition-slide`). Only the pill
 * moves. The bar carries `data-sidebar-tabs` for the site's styles. Links go through `fumadocs-core/link`, so in the
 * app they are client-side navigations, and in the Storybook plain links. Plain class strings only: the client island
 * `SidebarTabs` renders it.
 * @public
 */
export function SidebarTabBar({ tabs, onChoose }: SidebarTabBarProps) {
  const currentIndex = tabs.findIndex((tab) => tab.current)
  // The pill is half the bar wide; for the second tab it moves its own width along.
  const pillPlace = currentIndex === 1 ? 'translate-x-full' : ''

  return (
    <nav
      data-sidebar-tabs=""
      aria-label="Docs sections"
      className="relative grid grid-cols-2 rounded-md border border-subtle bg-page p-1"
    >
      {currentIndex === -1 ? null : (
        <span aria-hidden="true" className="pointer-events-none absolute inset-1">
          <span
            className={`block h-full w-1/2 rounded-sm border border-subtle bg-raised transition-slide ${pillPlace}`}
          />
        </span>
      )}
      {tabs.map((tab) => (
        <Link
          key={tab.url}
          href={tab.url}
          aria-current={tab.current ? 'true' : undefined}
          className={`relative flex h-control-sm items-center justify-center rounded-sm px-2 type-ui-sm transition-fade hover-state:text-primary ${tab.current ? 'text-primary' : 'text-muted'}`}
          onClick={(event) => {
            if (isPlainClick(event)) {
              onChoose?.(tab)
            }
          }}
        >
          {tab.title}
        </Link>
      ))}
    </nav>
  )
}
