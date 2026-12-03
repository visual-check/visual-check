// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { placePlates } from './plates'

let track: HTMLElement

beforeEach(() => {
  document.body.innerHTML = `
    <div id="track">
      <ol>
        <li><a href="#first">First</a></li>
        <li><a href="#second">Second</a></li>
      </ol>
    </div>
  `
  track = document.getElementById('track') as HTMLElement
  // happy-dom lays nothing out, so each link gets its place by hand.
  place('#first', 0, 28)
  place('#second', 28, 48)
})

function link(href: string): HTMLElement {
  return document.querySelector(`a[href="${href}"]`) as HTMLElement
}

function place(href: string, top: number, height: number) {
  Object.defineProperty(link(href), 'offsetTop', { configurable: true, value: top })
  Object.defineProperty(link(href), 'offsetHeight', { configurable: true, value: height })
}

/**
 * A length in pixels, as placePlates writes it.
 */
const pixels = (value: number) => `${value}px`
const plateTop = () => track.style.getPropertyValue('--plate-top')
const plateHeight = () => track.style.getPropertyValue('--plate-height')

describe('placePlates', () => {
  it('hides the plates while no heading is current', () => {
    placePlates(track, null)

    expect(track.hasAttribute('data-current')).toBe(false)
    expect(track.hasAttribute('data-placed')).toBe(false)
  })

  it('places them at the first current link without moving them', () => {
    placePlates(track, link('#first'))

    expect(track.hasAttribute('data-current')).toBe(true)
    expect([plateTop(), plateHeight()]).toEqual([pixels(0), pixels(28)])
    expect(track.hasAttribute('data-placed')).toBe(true)
    expect(track.hasAttribute('data-jitter')).toBe(false)
  })

  it('moves them to a new current link and jitters them', () => {
    placePlates(track, link('#first'))
    placePlates(track, link('#second'))

    expect([plateTop(), plateHeight()]).toEqual([pixels(28), pixels(48)])
    expect(track.hasAttribute('data-jitter')).toBe(true)
  })

  it('restarts the jitter on every change of link', () => {
    placePlates(track, link('#first'))
    placePlates(track, link('#second'))

    const removeAttribute = vi.spyOn(track, 'removeAttribute')

    placePlates(track, link('#first'))

    expect(removeAttribute).toHaveBeenCalledWith('data-jitter')
    expect(track.hasAttribute('data-jitter')).toBe(true)
  })

  it('only follows the same link when it moves, without jittering again', () => {
    placePlates(track, link('#first'))
    placePlates(track, link('#second'))
    place('#second', 40, 24)

    const removeAttribute = vi.spyOn(track, 'removeAttribute')

    placePlates(track, link('#second'))

    expect([plateTop(), plateHeight()]).toEqual([pixels(40), pixels(24)])
    expect(removeAttribute).not.toHaveBeenCalled()
    expect(track.hasAttribute('data-jitter')).toBe(true)
  })

  it('hides them again when no heading is current, and keeps them placed', () => {
    placePlates(track, link('#first'))

    placePlates(track, null)

    expect(track.hasAttribute('data-current')).toBe(false)
    expect(track.hasAttribute('data-placed')).toBe(true)
  })
})
