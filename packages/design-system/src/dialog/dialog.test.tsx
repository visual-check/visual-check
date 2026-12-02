import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DialogFooter, DialogForm, DialogHeader, Setting } from './dialog'

describe('DialogHeader', () => {
  const markup = renderToStaticMarkup(
    <DialogHeader id="title" closeLabel="Close cookie settings">
      Cookie settings
    </DialogHeader>,
  )

  it('gives the title the id the dialog is labelled by', () => {
    expect(markup).toMatch(/<h2 id="title"[^>]*>Cookie settings<\/h2>/)
  })

  it('closes the dialog with a named submit button in a dialog form, so it needs no script', () => {
    expect(markup).toMatch(
      /<form method="dialog"><button type="submit" [^>]*value="cancel" aria-label="Close cookie settings"/,
    )
  })
})

describe('DialogForm', () => {
  const markup = renderToStaticMarkup(
    <DialogForm>
      <DialogFooter>
        <button type="submit" value="decline">
          Decline all
        </button>
        <button type="submit" value="save">
          Save choice
        </button>
      </DialogFooter>
    </DialogForm>,
  )

  it('is a dialog form, so its buttons close the dialog', () => {
    expect(markup).toMatch(/^<form [^>]*method="dialog"/)
  })

  it('keeps each button’s value, which becomes the dialog’s returnValue', () => {
    const values = [...markup.matchAll(/<button type="submit" value="(\w+)">/g)].map(([, value]) => value)

    expect(values).toEqual(['decline', 'save'])
  })
})

describe('Setting', () => {
  it('shows a state word when the reader can’t change the setting', () => {
    const markup = renderToStaticMarkup(<Setting title="Remembered" state="Always on" note="Kept in your browser." />)

    expect(markup).toMatch(/<span[^>]*>Always on<\/span>/)
  })

  it('gives a toggle a switch named by the title', () => {
    const markup = renderToStaticMarkup(
      <Setting id="analytics-title" title="Analytics" toggle={{ name: 'analytics' }} note="A cookie." />,
    )

    const input = /<input ([^>]*)\/>/.exec(markup)?.[1] ?? ''

    expect(markup).toContain('<h3 id="analytics-title"')
    expect(input).toMatch(/^type="checkbox" role="switch" /)
    expect(input).toContain('name="analytics"')
    expect(input).toContain('aria-labelledby="analytics-title"')
  })

  it('shows the control in place of the state word', () => {
    const markup = renderToStaticMarkup(
      <Setting id="a" title="Analytics" control={<button type="button">toggle</button>} note="A cookie." />,
    )

    expect(markup).toContain('<h3 id="a"')
    expect(markup).toContain('<button type="button">toggle</button>')
  })
})
