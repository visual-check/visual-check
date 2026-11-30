'use client'

import { useEffect, useRef, useState } from 'react'
import { tabForHash, tabForKey, tabForLink } from './tab-selection'

/**
 * One tab and the panel it shows.
 */
interface TabItem {
  /**
   * The tab's id.
   */
  id: string
  /**
   * The id of the panel it shows, a server-rendered `role="tabpanel"` element with `data-tab-panel`.
   */
  panel: string
  /**
   * The tab's name, its accessible name.
   */
  name: string
  /**
   * The line under the name, its accessible description.
   */
  detail: string
}

/**
 * The tabs' class strings, from the server component that wraps the island.
 */
interface TabsLooks {
  /**
   * The row of tabs.
   */
  list: string
  /**
   * A tab. `aria-selected` marks the one selected.
   */
  tab: string
  /**
   * A tab's name.
   */
  name: string
  /**
   * The line under it.
   */
  detail: string
}

/**
 * The island's props.
 */
interface TabsIslandProps {
  /**
   * The row of tabs' accessible name.
   */
  label: string
  /**
   * The tabs, in order. The first is selected unless the page's address names another's panel.
   */
  tabs: readonly TabItem[]
  /**
   * The tabs' look.
   */
  looks: TabsLooks
}

/**
 * How the row of tabs comes into view when a tab is selected from elsewhere: always, for an address that names a
 * panel, or only when it has scrolled up under the header bar, for a "Next" link below the panel.
 */
type Reveal = 'always' | 'when-above'

/**
 * The selected tab, and how the tabs come into view once its panel shows, if they move at all. Each selection is a new
 * object, so selecting the tab already selected still brings the tabs into view.
 */
interface Selection {
  /**
   * The selected tab.
   */
  index: number
  /**
   * How the tabs come into view, or `null` when they stay put, as after a click on a tab or an arrow key.
   */
  reveal: Reveal | null
}

/**
 * Smooth scrolling, unless the reader asked for reduced motion.
 */
function scrollBehaviour(): ScrollBehavior {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

/**
 * Scrolls the row of tabs to just under the landing page's header bar, whose height is the page's
 * `scroll-padding-top`.
 */
function revealTabs(row: HTMLElement | null, reveal: Reveal) {
  if (row === null) {
    return
  }

  const underBar =
    row.getBoundingClientRect().top < Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)

  if (reveal === 'always' || underBar) {
    row.scrollIntoView({ block: 'start', behavior: scrollBehaviour() })
  }
}

/**
 * A row of tabs' behaviour, after the WAI-ARIA tabs pattern: a click or the arrows, Home and End select a tab, which
 * shows its panel and hides the others. Only the selected tab is in the tab order. The panels are the server's,
 * siblings it finds by id, so React never re-renders the scenes in them; the server renders the first one shown and
 * the others `hidden`. Once it runs it says `data-tabs="ready"` on `<html>` (see tabs-script.ts). A link to a panel,
 * such as a "Next" link, selects its tab, and so does a page address that names a panel, when the page loads or the
 * address changes. Its look comes from the server component that wraps it.
 */
export function TabsIsland({ label, tabs, looks }: TabsIslandProps) {
  const [selection, setSelection] = useState<Selection>({ index: 0, reveal: null })
  const selected = selection.index
  const list = useRef<HTMLDivElement>(null)
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    for (const [index, tab] of tabs.entries()) {
      const panel = document.getElementById(tab.panel)

      if (panel !== null) {
        panel.hidden = index !== selection.index
      }
    }

    // After the panel shows, so the tabs land where they will stay.
    if (selection.reveal !== null) {
      revealTabs(list.current, selection.reveal)
    }
  }, [selection, tabs])

  useEffect(() => {
    const root = document.documentElement
    const panels = tabs.map((tab) => tab.panel)

    // Only while the head script waits: after it gave up, every panel shows, and showing one would move the page.
    if (root.getAttribute('data-tabs') === 'wait') {
      root.setAttribute('data-tabs', 'ready')
    }

    function selectAddressedPanel() {
      const index = tabForHash(location.hash, panels)

      if (index !== undefined) {
        setSelection({ index, reveal: 'always' })
      }
    }

    function selectLinkedPanel(event: MouseEvent) {
      // A click's target is an element.
      const link = (event.target as Element).closest('a[href^="#"]')
      const index = tabForLink(link?.getAttribute('href'), event, panels)

      if (index !== undefined) {
        event.preventDefault()
        setSelection({ index, reveal: 'when-above' })
        tabButtons.current[index]?.focus({ preventScroll: true })
      }
    }

    selectAddressedPanel()
    addEventListener('hashchange', selectAddressedPanel)
    document.addEventListener('click', selectLinkedPanel)

    return () => {
      removeEventListener('hashchange', selectAddressedPanel)
      document.removeEventListener('click', selectLinkedPanel)
    }
  }, [tabs])

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      data-tab-list=""
      className={looks.list}
      onKeyDown={(event) => {
        const next = tabForKey(event, selected, tabs.length)

        if (next !== undefined) {
          event.preventDefault()
          setSelection({ index: next, reveal: null })
          tabButtons.current[next]?.focus()
        }
      }}
    >
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          ref={(button) => {
            tabButtons.current[index] = button
          }}
          type="button"
          role="tab"
          id={tab.id}
          aria-controls={tab.panel}
          aria-selected={index === selected}
          aria-labelledby={`${tab.id}-name`}
          aria-describedby={`${tab.id}-detail`}
          tabIndex={index === selected ? 0 : -1}
          className={looks.tab}
          onClick={() => setSelection({ index, reveal: null })}
        >
          {/* The space keeps the name and the line under it apart in the text; the grid stacks them. */}
          <span id={`${tab.id}-name`} className={looks.name}>
            {tab.name}
          </span>{' '}
          <span id={`${tab.id}-detail`} className={looks.detail}>
            {tab.detail}
          </span>
        </button>
      ))}
    </div>
  )
}
