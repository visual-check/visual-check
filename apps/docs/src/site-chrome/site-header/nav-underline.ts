/**
 * Where the nav's underline goes under a link, in pixels from the nav's padding box: the link's box inset by its own
 * horizontal padding, `size-nav-link-pad-x`, so the line spans the link's text.
 * @public
 */
export interface UnderlineBox {
  /**
   * The line's left edge.
   */
  left: number
  /**
   * The line's width.
   */
  width: number
}

/**
 * The underline's box under a link: from its offset and width, inset by its left and right padding.
 * @public
 */
export function underlineBoxOf(
  link: Pick<HTMLElement, 'offsetLeft' | 'offsetWidth'>,
  padding: { left: number; right: number },
): UnderlineBox {
  return { left: link.offsetLeft + padding.left, width: Math.max(0, link.offsetWidth - padding.left - padding.right) }
}

/**
 * Which sections the underline is placed for: the one whose link it goes under, and the current one.
 * @public
 */
export interface UnderlineSections {
  /**
   * The section whose link the line goes under: the one pointed at or focused, else the current one, or none to hide
   * it where it is.
   */
  target: string | null
  /**
   * The section in view, whose link has `aria-current`: the line is cyan under it and muted under any other.
   */
  current: string | null
}

/**
 * Places a nav's one underline (`data-nav-underline`) under the link to `target`, or hides it. A hidden line shows in
 * place, never sliding in from where it last was; so does a line placed `still`, as when the layout changes: it is
 * placed with its transitions off (`data-still`), which come back a frame later. The line's classes style
 * `data-away`, `data-hidden` and `data-still`.
 * @public
 */
export function placeNavUnderline(nav: HTMLElement, { target, current }: UnderlineSections, still: boolean): void {
  const line = nav.querySelector<HTMLElement>('[data-nav-underline]')
  const link = target === null ? null : nav.querySelector<HTMLElement>(`a[href="#${CSS.escape(target)}"]`)

  if (line === null) {
    return
  }

  if (link === null) {
    line.setAttribute('data-hidden', '')

    return
  }

  const style = getComputedStyle(link)
  const box = underlineBoxOf(link, {
    left: Number.parseFloat(style.paddingLeft) || 0,
    right: Number.parseFloat(style.paddingRight) || 0,
  })
  const jump = still || line.hasAttribute('data-hidden')

  if (jump) {
    line.setAttribute('data-still', '')
  }

  line.style.left = `${box.left}px`
  line.style.width = `${box.width}px`
  line.toggleAttribute('data-away', target !== current)
  line.removeAttribute('data-hidden')

  if (jump) {
    // Lays the line out where it now is before its transitions come back, so they never run from the old place.
    line.getBoundingClientRect()
    requestAnimationFrame(() => line.removeAttribute('data-still'))
  }
}
