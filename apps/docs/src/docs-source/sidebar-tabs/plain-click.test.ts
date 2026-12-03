import { describe, expect, it } from 'vitest'
import { type ClickFacts, isPlainClick } from './plain-click'

// A plain primary click, which each case changes in one way.
const plain: ClickFacts = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
}

describe('isPlainClick', () => {
  it('takes a primary click with no modifier key', () => {
    expect(isPlainClick(plain)).toBe(true)
  })

  it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const)('leaves a click with %s held', (key) => {
    expect(isPlainClick({ ...plain, [key]: true })).toBe(false)
  })

  it('leaves a middle click', () => {
    expect(isPlainClick({ ...plain, button: 1 })).toBe(false)
  })

  it('leaves a cancelled click', () => {
    expect(isPlainClick({ ...plain, defaultPrevented: true })).toBe(false)
  })
})
