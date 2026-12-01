// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { placeNavUnderline, underlineBoxOf } from './nav-underline'

describe('underlineBoxOf', () => {
  it("spans the link's text: its box inset by its padding at each side", () => {
    expect(underlineBoxOf({ offsetLeft: 40, offsetWidth: 120 }, { left: 10, right: 10 })).toEqual({
      left: 50,
      width: 100,
    })
  })

  it('never gives a negative width', () => {
    expect(underlineBoxOf({ offsetLeft: 0, offsetWidth: 12 }, { left: 10, right: 10 })).toEqual({ left: 10, width: 0 })
  })
})

/**
 * Each link's padding at each side, in pixels.
 */
const padding = 10

/**
 * A nav with a link per section, each at a known offset and width, and its underline, hidden as the server renders it.
 */
function navWith(sections: readonly string[]): HTMLElement {
  const nav = document.createElement('nav')

  nav.innerHTML = `${sections.map((id) => `<a href="#${id}">${id}</a>`).join('')}<span data-nav-underline="" data-hidden=""></span>`

  for (const [index, link] of [...nav.querySelectorAll('a')].entries()) {
    link.style.paddingLeft = `${padding}px`
    link.style.paddingRight = `${padding}px`
    Object.defineProperty(link, 'offsetLeft', { value: index * 100 })
    Object.defineProperty(link, 'offsetWidth', { value: 80 })
  }

  document.body.replaceChildren(nav)

  return nav
}

const line = (nav: HTMLElement) => nav.querySelector<HTMLElement>('[data-nav-underline]')

/**
 * The line's left edge and width, in pixels.
 */
const boxOf = (nav: HTMLElement) => ({
  left: Number.parseFloat(line(nav)?.style.left ?? ''),
  width: Number.parseFloat(line(nav)?.style.width ?? ''),
})

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('placeNavUnderline', () => {
  it("shows in place under the current section's link the first time, then lets its transitions back", async () => {
    const nav = navWith(['problem', 'agent'])

    placeNavUnderline(nav, { target: 'agent', current: 'agent' }, false)

    expect(boxOf(nav)).toEqual({ left: 110, width: 60 })
    expect(line(nav)?.hasAttribute('data-hidden')).toBe(false)
    expect(line(nav)?.hasAttribute('data-away')).toBe(false)
    expect(line(nav)?.hasAttribute('data-still')).toBe(true)

    await vi.advanceTimersToNextFrame()

    expect(line(nav)?.hasAttribute('data-still')).toBe(false)
  })

  it('slides to another link, muted while it is away, and back', async () => {
    const nav = navWith(['problem', 'agent'])

    placeNavUnderline(nav, { target: 'agent', current: 'agent' }, false)
    await vi.advanceTimersToNextFrame()
    placeNavUnderline(nav, { target: 'problem', current: 'agent' }, false)

    expect(boxOf(nav).left).toBe(10)
    expect(line(nav)?.hasAttribute('data-away')).toBe(true)
    expect(line(nav)?.hasAttribute('data-still')).toBe(false)

    placeNavUnderline(nav, { target: 'agent', current: 'agent' }, false)

    expect(boxOf(nav).left).toBe(110)
    expect(line(nav)?.hasAttribute('data-away')).toBe(false)
  })

  it('hides where it is with no section, and moves at once when the layout changes', () => {
    const nav = navWith(['problem', 'agent'])

    placeNavUnderline(nav, { target: 'agent', current: null }, false)
    placeNavUnderline(nav, { target: null, current: null }, false)

    expect(line(nav)?.hasAttribute('data-hidden')).toBe(true)
    expect(boxOf(nav).left).toBe(110)

    placeNavUnderline(nav, { target: 'problem', current: 'problem' }, true)

    expect(line(nav)?.hasAttribute('data-still')).toBe(true)
    expect(boxOf(nav).left).toBe(10)
  })
})
