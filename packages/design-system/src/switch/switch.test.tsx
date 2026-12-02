import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Switch } from './switch'

/**
 * The attributes of the switch's `<input>`, as the server renders it.
 */
function inputAttributes(markup: string): string {
  return /<input ([^>]*)\/>/.exec(markup)?.[1] ?? ''
}

describe('Switch, as the server renders it', () => {
  it('is a checkbox with the switch role, named by its label, that works without a script', () => {
    const attributes = inputAttributes(renderToStaticMarkup(<Switch name="analytics" aria-labelledby="title" />))

    expect(attributes).toMatch(/^type="checkbox" role="switch" /)
    expect(attributes).toContain('name="analytics"')
    expect(attributes).toContain('aria-labelledby="title"')
    expect(attributes).not.toContain('invisible')
  })

  it('is off unless told otherwise', () => {
    expect(inputAttributes(renderToStaticMarkup(<Switch aria-label="Analytics" />))).not.toContain('checked=""')
  })

  it('starts on with defaultChecked', () => {
    expect(inputAttributes(renderToStaticMarkup(<Switch defaultChecked aria-label="Analytics" />))).toContain(
      'checked=""',
    )
  })
})
