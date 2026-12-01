/**
 * What the reveal reads from its observer: whether the watched element is in the area under the bar, and where it and
 * that area are.
 */
interface RevealEntry {
  /**
   * Whether the element is in the area under the bar.
   */
  isIntersecting: boolean
  /**
   * Where the element is.
   */
  boundingClientRect: { bottom: number }
  /**
   * The area under the bar, `null` when the browser doesn't say.
   */
  rootBounds: { top: number } | null
}

/**
 * What the section tracking reads from its observer: which section, and whether it is in the top half of the page.
 */
interface SectionEntry {
  /**
   * Whether the section is in the top half of the page, below the bar.
   */
  isIntersecting: boolean
  /**
   * The section.
   */
  target: { id: string }
}

/**
 * The reveal observer's `rootMargin`: the area under a bar `header` tall, running far below the fold. An element below
 * the fold is in that area, as it is under the bar too, so a jump from there to past it, such as the End key or a link
 * lower down, takes it out of the area and shows the bar. Ten viewports down is far more than the hero's install
 * command can ever be below one.
 */
export function revealRootMargin(header: string): string {
  return `-${header} 0% 1000% 0%`
}

/**
 * Says whether the watched element has scrolled above the bar: out of the area under it and above it. One still
 * below the fold is out of that area too, so it doesn't count.
 */
export function hasScrolledAbove(entry: RevealEntry): boolean {
  return !entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0)
}

/**
 * Gives the ids of the sections in view after the observer's entries, which report only the sections that changed.
 */
export function inViewAfter(inView: ReadonlySet<string>, entries: readonly SectionEntry[]): Set<string> {
  const next = new Set(inView)

  for (const entry of entries) {
    if (entry.isIntersecting) {
      next.add(entry.target.id)
    } else {
      next.delete(entry.target.id)
    }
  }

  return next
}

/**
 * Gives the last of the sections, in page order, that is in view, or `null` when none is: the one whose top has most
 * recently passed the middle of the page. An anchor puts its section's top right under the bar, where the section
 * before it still touches the area, so the later one wins.
 */
export function lastInView(sectionIds: readonly string[], inView: ReadonlySet<string>): string | null {
  return sectionIds.findLast((id) => inView.has(id)) ?? null
}
