import { describe, expect, it } from 'vitest'
import { leavesSite } from './content-link'

describe('leavesSite', () => {
  it.each([
    'https://github.com/visual-check/action',
    'http://example.com',
    'mailto:hello@example.com',
    '//example.com',
  ])('leaves the site for %s', (href) => {
    expect(leavesSite(href)).toBe(true)
  })

  it.each(['/docs/config', '/docs/config#browser', '#steps', '/', ''])('stays on the site for %s', (href) => {
    expect(leavesSite(href)).toBe(false)
  })
})
