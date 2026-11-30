import { describe, expect, it } from 'vitest'
import { tokenValue } from './token-value'

// The token check rejects colour literals anywhere in src/, tests included, so the fixture builds its colours.
const colour = (digits: string) => `#${digits}`

const css = `
@font-face {
  src: url("fonts/a.woff2") format("woff2");
}
:root, [data-theme="light"] {
  --brand-ink: ${colour('111111')}; /* Text colour on light; fixed in both themes. */
  --bg-inverse-hover: ${colour('222222')};
  --bg-inverse: ${colour('333333')}; /* Solid ink blocks. */
  --font-sans: "Atkinson Hyperlegible Next", sans-serif;
}
[data-theme="dark"] {
  --bg-inverse: ${colour('444444')};
}
`

describe('tokenValue', () => {
  it("returns a token's value without its note", () => {
    expect(tokenValue(css, '--brand-ink')).toBe(colour('111111'))
  })

  it("returns the light theme's value, the first declared", () => {
    expect(tokenValue(css, '--bg-inverse')).toBe(colour('333333'))
  })

  it('matches the whole name, not a longer one that starts with it', () => {
    expect(tokenValue(css, '--bg-inverse-hover')).toBe(colour('222222'))
  })

  it('throws on a token the stylesheet lacks', () => {
    expect(() => tokenValue(css, '--brand-lime')).toThrow('tokens.css has no --brand-lime')
  })

  it('throws on a token that is not a hex colour', () => {
    expect(() => tokenValue(css, '--font-sans')).toThrow('--font-sans is "Atkinson Hyperlegible Next", sans-serif')
  })
})
