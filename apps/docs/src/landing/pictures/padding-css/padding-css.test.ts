import { describe, expect, it } from 'vitest'
import { paddingCss } from './padding-css'

describe('paddingCss', () => {
  it('writes the vertical, then the horizontal padding in pixels', () => {
    expect(paddingCss([10, 16])).toBe('10px 16px')
  })
})
