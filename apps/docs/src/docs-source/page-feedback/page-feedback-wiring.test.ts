// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { PageFeedback } from '@/analytics/events/events'
import { startPageFeedback } from './page-feedback-wiring'

let sent: PageFeedback[] = []
let stop: () => void = () => {}

beforeEach(() => {
  sent = []
  document.body.innerHTML = `
    <section id="feedback">
      <fieldset>
        <legend>Was this page helpful?</legend>
        <button type="button" aria-pressed="false" data-helpful="yes">Yes</button>
        <button type="button" aria-pressed="false" data-helpful="no"><span>No</span></button>
      </fieldset>
      <form hidden>
        <label for="text">What were you looking for?</label>
        <textarea id="text"></textarea>
        <button type="submit">Send</button>
      </form>
      <p role="status"></p>
    </section>
  `
  stop = startPageFeedback(document.getElementById('feedback') as HTMLElement, (feedback) => sent.push(feedback))
})

afterEach(() => stop())

const button = (answer: 'yes' | 'no') => document.querySelector(`[data-helpful="${answer}"]`) as HTMLButtonElement
const form = () => document.querySelector('form') as HTMLFormElement
const text = () => document.querySelector('textarea') as HTMLTextAreaElement
const status = () => document.querySelector('[role="status"]')?.textContent
const pressed = () => [button('yes'), button('no')].map((answer) => answer.getAttribute('aria-pressed'))

describe('startPageFeedback', () => {
  it('thanks the reader for a Yes and sends it', () => {
    button('yes').click()

    expect(pressed()).toEqual(['true', 'false'])
    expect(status()).toBe('Thanks for telling us.')
    expect(form().hidden).toBe(true)
    expect(sent).toEqual([{ kind: 'helpful', helpful: true }])
  })

  it('sends a No at once, shows the form and moves the focus to its text area', () => {
    ;(button('no').firstElementChild as HTMLElement).click()

    expect(pressed()).toEqual(['false', 'true'])
    expect(form().hidden).toBe(false)
    expect(status()).toBe('')
    expect(document.activeElement).toBe(text())
    expect(sent).toEqual([{ kind: 'helpful', helpful: false }])
  })

  it('sends what the reader wrote, hides the form, thanks them and focuses No', () => {
    button('no').click()
    text().value = 'How to run it in CI'
    form().requestSubmit()

    expect(sent).toEqual([
      { kind: 'helpful', helpful: false },
      { kind: 'text', text: 'How to run it in CI' },
    ])
    expect(form().hidden).toBe(true)
    expect(status()).toBe('Thanks. We read every answer when we decide what to fix next.')
    expect(document.activeElement).toBe(button('no'))
  })

  it('sends an answer once, however often it is pressed, and again when it changes', () => {
    button('no').click()
    button('no').click()
    button('yes').click()

    expect(sent).toEqual([
      { kind: 'helpful', helpful: false },
      { kind: 'helpful', helpful: true },
    ])
    expect(form().hidden).toBe(true)
  })

  it('does nothing once stopped', () => {
    stop()
    button('yes').click()

    expect(sent).toEqual([])
    expect(pressed()).toEqual(['false', 'false'])
  })
})
