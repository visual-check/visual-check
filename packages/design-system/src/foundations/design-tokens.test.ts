import { describe, expect, it } from 'vitest'
import { foundationTokens, tokensIn, withDarkValues } from './design-tokens'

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
  it('lists the tokens of the rule with that selector, with their values and notes', () => {
    expect(tokensIn(css, ':root, [data-theme="light"]')).toEqual([
      { name: '--bg-page', value: 'white', darkValue: 'white', note: 'Page background.' },
      { name: '--text-primary', value: 'black', darkValue: 'black', note: '' },
    ])
  })

  it('keeps the tokens whose name starts with the prefix', () => {
    expect(tokensIn(css, ':root', '--space-')).toEqual([
      { name: '--space-1', value: '1', darkValue: '1', note: 'Gap between a glyph and its label.' },
    ])
  })

  it('keeps a value as the file writes it, commas and spaces included', () => {
    const easing = [':root {', '  --ease-out: cubic-bezier(0.22, 1, 0.36, 1); /* Fades. */', '}'].join('\n')

    expect(tokensIn(easing, ':root')).toEqual([
      {
        name: '--ease-out',
        value: 'cubic-bezier(0.22, 1, 0.36, 1)',
        darkValue: 'cubic-bezier(0.22, 1, 0.36, 1)',
        note: 'Fades.',
      },
    ])
  })

  it('matches the whole selector, not a rule that starts with it', () => {
    expect(tokensIn(css, ':root').map((token) => token.name)).toEqual(['--space-1', '--radius-sm'])
  })

  it('has no tokens when no rule has the selector', () => {
    expect(tokensIn(css, '.missing')).toEqual([])
  })
})

describe('withDarkValues', () => {
  it("takes the dark rule's value for a token it overrides, and keeps the value of one it does not", () => {
    const tokens = withDarkValues(tokensIn(css, ':root, [data-theme="light"]'), css, '[data-theme="dark"]')

    expect(tokens.map(({ name, value, darkValue }) => ({ name, value, darkValue }))).toEqual([
      { name: '--bg-page', value: 'white', darkValue: 'black' },
      { name: '--text-primary', value: 'black', darkValue: 'black' },
    ])
  })
})

describe('foundationTokens', () => {
  it.each(Object.entries(foundationTokens))('finds the %s in tokens.css', (_group, tokens) => {
    expect(tokens().length).toBeGreaterThan(0)
  })

  it("gives a colour the dark theme overrides its dark theme's value", () => {
    const page = foundationTokens.colours().find((token) => token.name === '--bg-page')

    expect(page?.value).not.toBe('')
    expect(page?.darkValue).not.toBe(page?.value)
  })

  it('keeps the shadows out of the colours', () => {
    expect(foundationTokens.colours().some((token) => token.name.startsWith('--shadow-'))).toBe(false)
  })
})
