import { describe, expect, it } from 'vitest'
import { staysInDocs } from './docs-link'

describe('staysInDocs', () => {
  it.each(['/docs', '/docs/', '/docs/getting-started', '/docs#steps', '/docs?q=1', '#steps'])(
    'keeps %s in the docs',
    (href) => {
      expect(staysInDocs(href)).toBe(true)
    },
  )

  it.each(['/', '/design-system', '/docsearch', '/api/search', 'https://github.com/visual-check/action', ''])(
    'leaves the docs for %s',
    (href) => {
      expect(staysInDocs(href)).toBe(false)
    },
  )
})
