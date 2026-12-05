import { describe, expect, it } from 'vitest'
import { pageErrorLineOf } from './page-error-line.js'

describe('pageErrorLineOf', () => {
  it.each([
    [{ kind: 'console.error', text: 'TypeError: Failed to fetch' }, 'console.error TypeError: Failed to fetch'],
    [{ kind: 'error', text: 'Uncaught Error: boom' }, 'uncaught error Uncaught Error: boom'],
    [{ kind: 'unhandledrejection', text: 'Request timeout' }, 'unhandled rejection Request timeout'],
    [
      { kind: 'load', text: 'http://localhost:6006/api/orders', loadError: 'HTTP 404' },
      'failed load http://localhost:6006/api/orders · HTTP 404',
    ],
  ] as const)('gives %o as %s', (error, text) => {
    expect(pageErrorLineOf(error)).toBe(text)
  })

  it('keeps the first line of a text that spans several, with LF or CRLF line ends', () => {
    expect(pageErrorLineOf({ kind: 'error', text: 'Uncaught Error: boom\n    at render (a.tsx:1:1)' })).toBe(
      'uncaught error Uncaught Error: boom',
    )
    expect(pageErrorLineOf({ kind: 'error', text: 'Uncaught Error: boom\r\n    at render (a.tsx:1:1)' })).toBe(
      'uncaught error Uncaught Error: boom',
    )
  })

  it('skips blank lines to the first that holds text', () => {
    expect(pageErrorLineOf({ kind: 'console.error', text: '\n  \r\nBoom\nat a.tsx' })).toBe('console.error Boom')
  })

  it('gives the kind alone for a blank text', () => {
    expect(pageErrorLineOf({ kind: 'console.error', text: '' })).toBe('console.error')
    expect(pageErrorLineOf({ kind: 'console.error', text: ' \n ' })).toBe('console.error')
  })
})
