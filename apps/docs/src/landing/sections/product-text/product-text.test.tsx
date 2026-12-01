import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ProductText } from './product-text'

describe('ProductText', () => {
  it('keeps every visual-check in the text on one line, and the rest as it is', () => {
    expect(renderToStaticMarkup(<ProductText text="visual-check runs, and visual-check stops." />)).toBe(
      '<span class="whitespace-nowrap">visual-check</span> runs, and <span class="whitespace-nowrap">visual-check</span> stops.',
    )
  })

  it('leaves text without the name alone', () => {
    expect(renderToStaticMarkup(<ProductText text="Chromatic is hosted." />)).toBe('Chromatic is hosted.')
  })
})
