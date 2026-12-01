import { describe, expect, it } from 'vitest'
import { foundationTokens, tokensIn } from './design-tokens'

const css = [
  '@font-face {',
  '  font-family: "Sans";',
  '}',
  ':root, [data-theme="light"] {',
  '  --bg-page: white; /* Page background. */',
  '  --text-primary: black;',
  '}',
  '[data-theme="dark"] {',
  '  --bg-page: black;',
  '}',
  ':root {',
  '  --space-1: 1; /* Gap between a glyph and its label. */',
  '  --radius-sm: 1;',
  '}',
].join('\n')

describe('tokensIn', () => {
  it('lists the tokens of the rule with that selector, with their notes', () => {
    expect(tokensIn(css, ':root, [data-theme="light"]')).toEqual([
      { name: '--bg-page', note: 'Page background.' },
      { name: '--text-primary', note: '' },
    ])
  })

  it('keeps the tokens whose name starts with the prefix', () => {
    expect(tokensIn(css, ':root', '--space-')).toEqual([
      { name: '--space-1', note: 'Gap between a glyph and its label.' },
    ])
  })

  it('matches the whole selector, not a rule that starts with it', () => {
    expect(tokensIn(css, ':root').map((token) => token.name)).toEqual(['--space-1', '--radius-sm'])
  })

  it('has no tokens when no rule has the selector', () => {
    expect(tokensIn(css, '.missing')).toEqual([])
  })
})

describe('foundationTokens', () => {
  it.each(Object.entries(foundationTokens))('finds the %s in tokens.css', (_group, tokens) => {
    expect(tokens().length).toBeGreaterThan(0)
  })

  it('keeps the shadows out of the colours', () => {
    expect(foundationTokens.colours().some((token) => token.name.startsWith('--shadow-'))).toBe(false)
  })
})
