'use client'

import { TOCScrollArea, useActiveAnchor, useTOCItems } from '@fumadocs/base-ui/components/toc'
import type { TOCProps } from '@fumadocs/base-ui/layouts/spacious/page/slots/toc'
import { TOCItem, type TOCItemType } from 'fumadocs-core/toc'
import { type RefObject, useEffect, useId, useRef } from 'react'
import { placePlates } from './plates'
import styles from './table-of-contents.module.css'

/**
 * The docs page's table of contents, in Fumadocs' `TOCProvider`: "On this page" over the page's headings on a rail,
 * the current one (`single`) in ink and marked by the brand's two plates, in register at rest. When the current
 * heading changes, the plates move to it off register (the misprint, `placePlates`), unless the reader asks for reduced
 * motion. Renders nothing for a page without headings. Plain class strings only: it is a client component.
 * @public
 */
export function TableOfContents() {
  const items = useTOCItems()
  const active = useActiveAnchor()
  const headingId = useId()
  const track = useRef<HTMLDivElement>(null)

  usePlates(track, active)

  if (items.length === 0) {
    return null
  }

  return (
    <nav aria-labelledby={headingId}>
      <h2 id={headingId} className="type-label text-muted">
        On this page
      </h2>
      {/* Fumadocs' scroll area: its own space-3 above the list sets it off from the heading, clear of its fading top
          edge. Widened to the left, so its clip leaves room for the cyan plate's jitter. */}
      <TOCScrollArea className="-ms-2 ps-2">
        <div ref={track} className={`${styles.track} border-s border-subtle`}>
          <ol>
            {items.map((item) => (
              <li key={item.url}>
                <HeadingLink item={item} current={item.url === `#${active}`} />
              </li>
            ))}
          </ol>
          <span aria-hidden="true" className={`${styles.plate} ${styles.cyan}`} />
          <span aria-hidden="true" className={`${styles.plate} ${styles.magenta}`} />
        </div>
      </TOCScrollArea>
    </nav>
  )
}

/**
 * The props of {@link HeadingLink}.
 */
interface HeadingLinkProps {
  /**
   * The heading the link leads to.
   */
  item: TOCItemType
  /**
   * Whether the heading is the one being read.
   */
  current: boolean
}

/**
 * The link to one heading: indented under the rail by its depth, a section's subsections further in.
 */
function HeadingLink({ item, current }: HeadingLinkProps) {
  const indent = item.depth <= 2 ? 'ps-4' : 'ps-8'

  return (
    <TOCItem
      href={item.url}
      aria-current={current ? 'location' : undefined}
      className={`block py-1 pe-3 ${indent} type-small transition-fade hover-state:text-primary ${current ? 'text-primary' : 'text-muted'}`}
    >
      {item.title}
    </TOCItem>
  )
}

/**
 * Keeps the plates on the current heading's link: when it changes, and when the list's size changes (a resize, a font
 * loading), which moves the link without changing it.
 */
function usePlates(track: RefObject<HTMLDivElement | null>, active: string | undefined) {
  useEffect(() => {
    const element = track.current

    if (element === null) {
      return
    }

    const place = () => placePlates(element, currentLink(element, active))
    const observer = new ResizeObserver(place)

    place()
    observer.observe(element)

    return () => observer.disconnect()
  }, [track, active])
}

/**
 * The link to the current heading in the track, or `null` while none is current.
 */
function currentLink(track: HTMLElement, active: string | undefined): HTMLElement | null {
  if (active === undefined) {
    return null
  }

  return track.querySelector<HTMLElement>(`a[href="#${CSS.escape(active)}"]`)
}

/**
 * Our table of contents in Fumadocs' box, `#nd-toc` (styled in fumadocs.css), as `DocsPage`'s `slots.toc.main`: the
 * column beside the page from Fumadocs' `5xl` page width up. Nothing for a page without headings, as Fumadocs' own.
 * It takes Fumadocs' props and ignores them: the look is ours.
 * @public
 */
export function TocColumn(_props: TOCProps) {
  const items = useTOCItems()

  if (items.length === 0) {
    return null
  }

  return (
    <div id="nd-toc">
      <TableOfContents />
    </div>
  )
}
