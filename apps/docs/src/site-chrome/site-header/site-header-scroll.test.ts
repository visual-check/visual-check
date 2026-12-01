import { describe, expect, it } from 'vitest'
import { hasScrolledAbove, inViewAfter, lastInView, revealRootMargin } from './site-header-scroll'

describe('revealRootMargin', () => {
  it('starts the area under the bar and runs it far below the fold, so an element below the fold is in it', () => {
    expect(revealRootMargin('var(--size-header)')).toBe('-var(--size-header) 0% 1000% 0%')
  })
})

describe('hasScrolledAbove', () => {
  const underTheBar = { top: 48 }

  it('is true once the element is out of the area under the bar and above it', () => {
    expect(
      hasScrolledAbove({ isIntersecting: false, boundingClientRect: { bottom: 40 }, rootBounds: underTheBar }),
    ).toBe(true)
    expect(
      hasScrolledAbove({ isIntersecting: false, boundingClientRect: { bottom: 48 }, rootBounds: underTheBar }),
    ).toBe(true)
  })

  it('is false while any of the element is under the bar', () => {
    expect(
      hasScrolledAbove({ isIntersecting: true, boundingClientRect: { bottom: 60 }, rootBounds: underTheBar }),
    ).toBe(false)
  })

  it('is false for an element still below the fold', () => {
    expect(
      hasScrolledAbove({ isIntersecting: false, boundingClientRect: { bottom: 900 }, rootBounds: underTheBar }),
    ).toBe(false)
  })

  it('takes the top of the viewport when the browser gives no area', () => {
    expect(hasScrolledAbove({ isIntersecting: false, boundingClientRect: { bottom: -1 }, rootBounds: null })).toBe(true)
    expect(hasScrolledAbove({ isIntersecting: false, boundingClientRect: { bottom: 10 }, rootBounds: null })).toBe(
      false,
    )
  })
})

describe('inViewAfter', () => {
  it('adds the sections that came into view and drops the ones that left, keeping the rest', () => {
    const before = new Set(['problem', 'how-it-works'])
    const after = inViewAfter(before, [
      { isIntersecting: false, target: { id: 'problem' } },
      { isIntersecting: true, target: { id: 'agent' } },
    ])

    expect([...after].sort()).toEqual(['agent', 'how-it-works'])
    expect([...before].sort()).toEqual(['how-it-works', 'problem'])
  })
})

describe('lastInView', () => {
  const sections = ['problem', 'how-it-works', 'agent', 'compare', 'faq']

  it('gives the last section in page order that is in view', () => {
    expect(lastInView(sections, new Set(['faq', 'agent']))).toBe('faq')
    expect(lastInView(sections, new Set(['how-it-works']))).toBe('how-it-works')
  })

  it('gives null when none is in view', () => {
    expect(lastInView(sections, new Set())).toBeNull()
    expect(lastInView(sections, new Set(['features']))).toBeNull()
  })
})
