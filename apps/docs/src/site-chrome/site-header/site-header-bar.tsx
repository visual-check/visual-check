'use client'

import { container } from '@visual-check/design-system/container'
import { type FocusEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { placeNavUnderline, type UnderlineSections } from './nav-underline'
import { hasScrolledAbove, inViewAfter, lastInView, revealRootMargin } from './site-header-scroll'

/**
 * A section of the page the header bar links to.
 */
export interface PageSection {
  /**
   * The section's id, the link's target.
   */
  id: string
  /**
   * The link's text.
   */
  label: string
}

/**
 * The header bar's props.
 */
interface SiteHeaderBarProps {
  /**
   * The id of the element the bar waits for: it slides down once that element has scrolled above it.
   */
  revealAfter: string
  /**
   * The sections the bar links to, in page order.
   */
  sections: readonly PageSection[]
  /**
   * The bar's logo link, rendered on the server.
   */
  logo: ReactNode
  /**
   * The bar's actions after the links, rendered on the server.
   */
  actions: ReactNode
  /**
   * The id of the element that takes the focus when the bar hides with the focus in it, such as the top row's logo
   * link, so the focus never stays in an inert bar.
   */
  focusOnHide: string
}

/**
 * The bar's height, `size-header`: the reveal waits for the element to pass under it, and the section in view is the
 * one below it.
 */
function headerHeight(): string {
  return getComputedStyle(document.documentElement).getPropertyValue('--size-header').trim()
}

/**
 * The header bar's behaviour (bundle.css › .vc-header__bar): it slides down once `revealAfter` has scrolled above it,
 * however the page got there, and back up when that comes back. While hidden it is inert and out of the accessibility
 * tree, so a keyboard never reaches it; when it hides with the focus in it, `focusOnHide` takes the focus first. Its
 * link to the section in view gets `aria-current`. Two observers, nothing on scroll. One underline serves every link:
 * it rests under the current section's link in cyan, slides under a link the pointer or the keyboard's visible focus
 * is on, muted while it is away, and slides back when they leave. With no current section it hides, and shows in
 * place on the first link pointed at. The `:root:has([data-header-bar])`
 * rule in the app's site.css, which sets `scroll-padding-top`, depends on this element's `data-header-bar` attribute.
 */
export function SiteHeaderBar({ revealAfter, sections, logo, actions, focusOnHide }: SiteHeaderBarProps) {
  const [shown, setShown] = useState(false)
  const [current, setCurrent] = useState<string | null>(null)
  const [pointed, setPointed] = useState<string | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  // The sections the underline was last placed for, which a new layout places it for again.
  const placed = useRef<UnderlineSections>({ target: null, current: null })

  useEffect(() => {
    const target = document.getElementById(revealAfter)

    if (target === null) {
      return
    }

    // The area under the bar and below the fold: the element has gone once it has left that area upwards.
    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries.at(-1)

        if (latest === undefined) {
          return
        }

        const show = hasScrolledAbove(latest)

        // Before the bar turns inert, which would drop the focus to the page's start.
        if (!show && bar.current?.contains(document.activeElement)) {
          document.getElementById(focusOnHide)?.focus({ preventScroll: true })
        }

        setShown(show)
      },
      { rootMargin: revealRootMargin(headerHeight()) },
    )

    observer.observe(target)

    return () => observer.disconnect()
  }, [revealAfter, focusOnHide])

  useEffect(() => {
    const sectionIds = sections.map((section) => section.id)
    let inView = new Set<string>()
    // The sections in the top half of the page, below the bar. The last of them is the one in view.
    const observer = new IntersectionObserver(
      (entries) => {
        inView = inViewAfter(inView, entries)
        setCurrent(lastInView(sectionIds, inView))
      },
      { rootMargin: `-${headerHeight()} 0% -50% 0%` },
    )

    for (const id of sectionIds) {
      const element = document.getElementById(id)

      if (element !== null) {
        observer.observe(element)
      }
    }

    return () => observer.disconnect()
  }, [sections])

  useEffect(() => {
    const sections = { target: pointed ?? current, current }

    placed.current = sections

    if (nav.current !== null) {
      placeNavUnderline(nav.current, sections, false)
    }
  }, [pointed, current])

  useEffect(() => {
    // A new width or the fonts arriving move the links, and the line goes with them at once.
    const replace = () => {
      if (nav.current !== null) {
        placeNavUnderline(nav.current, placed.current, true)
      }
    }

    window.addEventListener('resize', replace)
    void document.fonts.ready.then(replace)

    return () => window.removeEventListener('resize', replace)
  }, [])

  /**
   * The section of the link an event happened on, or none.
   */
  const sectionOf = (event: PointerEvent | FocusEvent) =>
    (event.target as Element).closest('a')?.getAttribute('href')?.slice(1) ?? null

  return (
    <div
      ref={bar}
      data-header-bar
      inert={!shown}
      aria-hidden={shown ? undefined : true}
      className={`fixed inset-x-0 top-0 z-40 border-subtle border-b bg-page transition-transform duration-spring ease-out ${shown ? '' : '-translate-y-full'}`}
    >
      <div className={`${container} flex h-header items-center gap-4 lg:gap-6`}>
        {logo}
        {/* From `lg`: narrower, the landing page's links run into the actions. */}
        <nav
          ref={nav}
          aria-label="On this page"
          className="relative -ml-2 hidden min-w-0 gap-1 lg:flex"
          onPointerOver={(event) => {
            const section = sectionOf(event)

            // Between two links the pointer is on the nav itself: the line stays where it is.
            if (section !== null) {
              setPointed(section)
            }
          }}
          onPointerLeave={() => setPointed(null)}
          onFocus={(event) => {
            if ((event.target as Element).matches(':focus-visible')) {
              setPointed(sectionOf(event))
            }
          }}
          onBlur={(event) => {
            // Focus moving to another link moves the line there instead.
            if (!nav.current?.contains(event.relatedTarget)) {
              setPointed(null)
            }
          }}
        >
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-current={section.id === current ? 'location' : undefined}
              className="inline-flex min-h-icon-button items-center whitespace-nowrap rounded-md px-nav-link-pad-x text-muted no-underline type-nav-link transition-fade hover-state:text-primary current:text-primary"
            >
              {section.label}
            </a>
          ))}
          <span
            aria-hidden="true"
            data-nav-underline=""
            data-hidden=""
            className="pointer-events-none absolute bottom-nav-underline-inset left-0 h-underline-strong rounded-pill bg-text-cyan transition-slide data-away:bg-text-muted data-hidden:opacity-0 data-still:transition-none"
          />
        </nav>
        <div className="ml-auto flex items-center gap-1">{actions}</div>
      </div>
    </div>
  )
}
