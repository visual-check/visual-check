import { describe, expect, it } from 'vitest'
import { captureGlobalsOf } from './capture-globals.js'

describe('captureGlobalsOf', () => {
  it("turns addon-a11y's automatic scan off when the Storybook declares the a11y global", () => {
    expect(captureGlobalsOf(['theme', 'a11y'])).toEqual({ a11y: { manual: true } })
  })

  it("sets nothing when the Storybook doesn't declare the a11y global, so Storybook has no unknown global to warn about", () => {
    expect(captureGlobalsOf(['theme'])).toEqual({})
  })

  it("sets nothing when the page couldn't read the declared globals", () => {
    expect(captureGlobalsOf(null)).toEqual({})
  })
})
