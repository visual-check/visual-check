// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { showVariant } from './variants'

/**
 * A status line with three stacked variants, the last current, and a child that isn't a variant.
 */
function group() {
  const element = document.createElement('span')

  element.innerHTML =
    '<span data-variant="starting">Starting…</span><span data-variant="diffs">2 visual diffs</span><span data-variant="written" data-current="">2 written</span><b>note</b>'

  return element
}

const currents = (element: Element) =>
  [...element.querySelectorAll('[data-current]')].map((variant) => variant.getAttribute('data-variant'))

describe('showVariant', () => {
  it('makes the named variant the only current one', () => {
    const element = group()

    showVariant(element, 'diffs')

    expect(currents(element)).toEqual(['diffs'])
  })

  it('hides them all for a name none has', () => {
    const element = group()

    showVariant(element, '')

    expect(currents(element)).toEqual([])
  })

  it('leaves children that are not variants alone', () => {
    const element = group()

    showVariant(element, 'starting')

    expect(element.querySelector('b')?.hasAttribute('data-current')).toBe(false)
  })
})
