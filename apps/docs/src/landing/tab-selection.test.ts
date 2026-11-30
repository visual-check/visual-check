import { describe, expect, it } from 'vitest'
import { tabForHash, tabForKey, tabForLink } from './tab-selection'

const key = (name: string, modifiers: { altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean } = {}) => ({
  key: name,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  ...modifiers,
})

describe('tabForKey', () => {
  it.each([
    ['ArrowRight', 0, 1],
    ['ArrowDown', 1, 2],
    ['ArrowLeft', 2, 1],
    ['ArrowUp', 1, 0],
  ])('moves %s from tab %i to tab %i', (name, current, next) => {
    expect(tabForKey(key(name), current, 3)).toBe(next)
  })

  it('wraps around at both ends', () => {
    expect(tabForKey(key('ArrowRight'), 2, 3)).toBe(0)
    expect(tabForKey(key('ArrowLeft'), 0, 3)).toBe(2)
  })

  it('goes to the first tab on Home and the last on End', () => {
    expect(tabForKey(key('Home'), 2, 3)).toBe(0)
    expect(tabForKey(key('End'), 0, 3)).toBe(2)
  })

  it('moves nowhere on any other key', () => {
    expect(tabForKey(key('Enter'), 1, 3)).toBeUndefined()
    expect(tabForKey(key('a'), 1, 3)).toBeUndefined()
  })

  it.each([
    ['Alt', { altKey: true }],
    ['Ctrl', { ctrlKey: true }],
    ['Meta', { metaKey: true }],
  ])('leaves an arrow held with %s to the browser', (_, modifiers) => {
    expect(tabForKey(key('ArrowLeft', modifiers), 1, 3)).toBeUndefined()
    expect(tabForKey(key('Home', modifiers), 1, 3)).toBeUndefined()
  })
})

const panels = ['results-terminal', 'results-storybook', 'results-pull-request']

describe('tabForHash', () => {
  it("selects the tab of the panel a URL's hash names", () => {
    expect(tabForHash('#results-terminal', panels)).toBe(0)
    expect(tabForHash('#results-pull-request', panels)).toBe(2)
  })

  it('selects no tab for any other hash', () => {
    expect(tabForHash('', panels)).toBeUndefined()
    expect(tabForHash('#faq', panels)).toBeUndefined()
    expect(tabForHash('results-storybook', panels)).toBeUndefined()
    expect(tabForHash(null, panels)).toBeUndefined()
  })
})

describe('tabForLink', () => {
  const plain = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }

  it('selects the tab of the panel a link points at', () => {
    expect(tabForLink('#results-storybook', plain, panels)).toBe(1)
    expect(tabForLink('#results-pull-request', plain, panels)).toBe(2)
  })

  it('selects no tab for a link to anything else, or for no link', () => {
    expect(tabForLink('#faq', plain, panels)).toBeUndefined()
    expect(tabForLink('/docs', plain, panels)).toBeUndefined()
    expect(tabForLink(undefined, plain, panels)).toBeUndefined()
  })

  it.each([
    ['a middle click', { button: 1 }],
    ['⌘', { metaKey: true }],
    ['Ctrl', { ctrlKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
  ])('leaves %s to the browser', (_, click) => {
    expect(tabForLink('#results-storybook', { ...plain, ...click }, panels)).toBeUndefined()
  })
})
