// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ConsentChoice, ConsentStatus } from '@/analytics/consent/consent-choice'
import { type Consent, startConsent } from './consent-wiring'

const markup = { bar: 'bar', dialog: 'settings', switchName: 'analytics', opener: '[data-opener]' }

beforeEach(() => {
  document.body.innerHTML = `
    <section id="bar">
      <button type="button" data-consent-choice="decline">Decline</button>
      <button type="button" data-consent-choice="accept"><span>Accept</span></button>
    </section>
    <button type="button" data-opener><span>Cookie settings</span></button>
    <button type="button" id="other">Other</button>
    <dialog id="settings"><form method="dialog"><input type="checkbox" name="analytics"></form></dialog>
    <main id="main"><p>Content</p></main>
  `
  observers.length = 0
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
})

let stop: () => void = () => {}

afterEach(() => {
  stop()
  vi.unstubAllGlobals()
})

/**
 * A stand-in for `ResizeObserver`, whose `resize` runs its callback as a change of the bar's size would.
 */
class FakeResizeObserver {
  observed: Element[] = []
  disconnected = false

  constructor(private readonly callback: () => void) {
    observers.push(this)
  }

  observe(element: Element) {
    this.observed.push(element)
    this.callback()
  }

  disconnect() {
    this.disconnected = true
  }

  resize() {
    this.callback()
  }
}

const observers: FakeResizeObserver[] = []

/**
 * A stand-in for PostHog's consent that starts at `initial` and keeps each choice applied.
 */
function fakeConsent(initial: ConsentStatus | null): Consent & { applied: ConsentChoice[] } {
  let status = initial
  const applied: ConsentChoice[] = []

  return {
    applied,
    status: () => status,
    apply: (choice) => {
      applied.push(choice)
      status = choice === 'accept' ? 'granted' : 'denied'
    },
  }
}

const root = document.documentElement
const byId = (id: string) => document.getElementById(id) as HTMLElement
const dialog = () => byId('settings') as HTMLDialogElement
const analyticsSwitch = () => document.querySelector('input[name="analytics"]') as HTMLInputElement
const click = (selector: string) => (document.querySelector(selector) as HTMLElement).click()

/**
 * Closes the dialog as a footer button, the close button or Escape would, with that `returnValue`.
 */
function closeWith(returnValue: string) {
  dialog().returnValue = returnValue
  dialog().dispatchEvent(new Event('close'))
}

describe('without PostHog', () => {
  it('marks nothing and wires nothing, so the bar and the openers stay hidden', () => {
    const consent = fakeConsent(null)
    stop = startConsent(markup, consent)

    click('[data-consent-choice="accept"]')
    click('[data-opener]')

    expect(root.hasAttribute('data-analytics')).toBe(false)
    expect(root.hasAttribute('data-consent-pending')).toBe(false)
    expect(consent.applied).toEqual([])
  })

  it('wires nothing when the markup is missing', () => {
    document.body.innerHTML = ''
    stop = startConsent(markup, fakeConsent('pending'))

    expect(root.hasAttribute('data-analytics')).toBe(false)
  })
})

describe('the bar', () => {
  it('shows while the visitor has not chosen, and the openers show while PostHog runs', () => {
    stop = startConsent(markup, fakeConsent('pending'))

    expect(root.hasAttribute('data-analytics')).toBe(true)
    expect(root.hasAttribute('data-consent-pending')).toBe(true)
  })

  it.each(['granted', 'denied'] as const)('stays hidden once the visitor has chosen (%s)', (status) => {
    stop = startConsent(markup, fakeConsent(status))

    expect(root.hasAttribute('data-analytics')).toBe(true)
    expect(root.hasAttribute('data-consent-pending')).toBe(false)
  })

  it.each([
    ['accept', 'accept'],
    ['decline', 'decline'],
  ] as const)('applies %s, hides, and moves the focus to the main content', (button, choice) => {
    const consent = fakeConsent('pending')
    stop = startConsent(markup, consent)
    const pressed = document.querySelector(`[data-consent-choice="${button}"]`) as HTMLElement

    pressed.focus()
    pressed.click()

    expect(consent.applied).toEqual([choice])
    expect(root.hasAttribute('data-consent-pending')).toBe(false)
    expect(document.activeElement).toBe(byId('main'))
    expect(byId('main').getAttribute('tabindex')).toBe('-1')
  })

  it("keeps the main content's own tabindex", () => {
    byId('main').setAttribute('tabindex', '0')
    stop = startConsent(markup, fakeConsent('pending'))

    click('[data-consent-choice="accept"]')

    expect(byId('main').getAttribute('tabindex')).toBe('0')
    expect(document.activeElement).toBe(byId('main'))
  })

  it('keeps room for itself at its height while it shows, and gives it back on a choice', () => {
    stop = startConsent(markup, fakeConsent('pending'))
    const height = () => root.style.getPropertyValue('--consent-bar-height')

    // The bar's height in CSS pixels, as offsetHeight gives it.
    const barHeight = 120

    Object.defineProperty(byId('bar'), 'offsetHeight', { configurable: true, value: barHeight })
    observers[0]?.resize()

    expect(observers[0]?.observed).toEqual([byId('bar')])
    expect(height()).toBe(`${barHeight}px`)

    closeWith('decline')

    expect(observers[0]?.disconnected).toBe(true)
    expect(height()).toBe('')
  })

  it('keeps no room when it does not show', () => {
    stop = startConsent(markup, fakeConsent('granted'))

    expect(observers).toEqual([])
  })

  it.each([
    ['__ph_opt_in_out_phc_test', false],
    ['theme', true],
  ] as const)('follows a choice made in another tab (storage key %j: still shown %j)', (key, shown) => {
    const consent = fakeConsent('pending')
    stop = startConsent(markup, consent)

    consent.apply('accept')
    window.dispatchEvent(new StorageEvent('storage', { key }))

    expect(root.hasAttribute('data-consent-pending')).toBe(shown)
  })

  it('shows again when another tab clears the choice', () => {
    const consent = fakeConsent('granted')
    stop = startConsent(markup, consent)
    const reset = fakeConsent('pending')

    consent.status = reset.status
    window.dispatchEvent(new StorageEvent('storage', { key: null }))

    expect(root.hasAttribute('data-consent-pending')).toBe(true)
    expect(observers).toHaveLength(1)
  })

  it('applies the choice of a button whose label is a child element', () => {
    const consent = fakeConsent('pending')
    stop = startConsent(markup, consent)

    click('[data-consent-choice="accept"] span')

    expect(consent.applied).toEqual(['accept'])
  })

  it('leaves the focus elsewhere alone', () => {
    stop = startConsent(markup, fakeConsent('pending'))
    byId('other').focus()

    closeWith('accept')

    expect(document.activeElement).toBe(byId('other'))
  })

  it('ignores clicks on the bar outside its buttons', () => {
    const consent = fakeConsent('pending')
    stop = startConsent(markup, consent)

    click('#bar')

    expect(consent.applied).toEqual([])
    expect(root.hasAttribute('data-consent-pending')).toBe(true)
  })
})

describe('the cookie settings', () => {
  it.each([
    ['granted', true],
    ['denied', false],
    ['pending', false],
  ] as const)('open with the switch set to the saved choice (%s), and an empty returnValue', (status, on) => {
    stop = startConsent(markup, fakeConsent(status))
    analyticsSwitch().checked = !on
    dialog().returnValue = 'save'

    click('[data-opener] span')

    expect(dialog().open).toBe(true)
    expect(analyticsSwitch().checked).toBe(on)
    expect(dialog().returnValue).toBe('')
  })

  it('open only from an opener, and only once', () => {
    stop = startConsent(markup, fakeConsent('denied'))
    const showModal = vi.spyOn(dialog(), 'showModal')

    click('#other')
    click('[data-opener]')
    click('[data-opener]')

    expect(showModal).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['accept', false, ['accept']],
    ['decline', true, ['decline']],
    ['save', true, ['accept']],
    ['save', false, ['decline']],
    ['cancel', true, []],
    ['', true, []],
  ] as const)('apply %j with the switch on: %j as %j', (returnValue, on, applied) => {
    const consent = fakeConsent('denied')
    stop = startConsent(markup, consent)
    analyticsSwitch().checked = on

    closeWith(returnValue)

    expect(consent.applied).toEqual(applied)
  })

  it('hide the bar on any choice', () => {
    stop = startConsent(markup, fakeConsent('pending'))

    closeWith('decline')

    expect(root.hasAttribute('data-consent-pending')).toBe(false)
  })

  it('keep the bar on cancel', () => {
    stop = startConsent(markup, fakeConsent('pending'))

    closeWith('cancel')

    expect(root.hasAttribute('data-consent-pending')).toBe(true)
  })
})

it('undoes the marks, the room and the listeners when it stops', () => {
  const consent = fakeConsent('pending')
  startConsent(markup, consent)()

  click('[data-consent-choice="accept"]')
  closeWith('accept')
  window.dispatchEvent(new StorageEvent('storage', { key: null }))

  expect(root.hasAttribute('data-analytics')).toBe(false)
  expect(root.hasAttribute('data-consent-pending')).toBe(false)
  expect(root.style.getPropertyValue('--consent-bar-height')).toBe('')
  expect(observers[0]?.disconnected).toBe(true)
  expect(consent.applied).toEqual([])
})
