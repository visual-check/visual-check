import { beforeEach, describe, expect, it, vi } from 'vitest'
import { capture, captureAnswerEvenBeforeChoice } from './capture'
import type { SiteEvent } from './events'

/**
 * A stand-in for PostHog's main instance, and the spy that stands in for the cookieless instance's sender.
 */
const fake = vi.hoisted(() => {
  const main = {
    __loaded: true,
    status: 'pending' as 'pending' | 'granted' | 'denied',
    capture: vi.fn(),
    get_explicit_consent_status: () => main.status,
  }

  return { main, sendCookieless: vi.fn() }
})

vi.mock('posthog-js', () => ({ default: fake.main }))
vi.mock('@/analytics/cookieless-answer/cookieless-answer', () => ({ sendCookieless: fake.sendCookieless }))

const answer: SiteEvent = { name: 'page_helpful_answered', properties: { helpful: true, path: '/docs' } }

beforeEach(() => {
  fake.main.__loaded = true
  fake.main.status = 'pending'
  fake.main.capture.mockClear()
  fake.sendCookieless.mockClear()
})

describe('capture', () => {
  it('sends an event through PostHog', () => {
    capture(answer)

    expect(fake.main.capture).toHaveBeenCalledWith('page_helpful_answered', { helpful: true, path: '/docs' })
  })

  it('sends nothing without PostHog, or for no event', () => {
    capture(null)
    fake.main.__loaded = false
    capture(answer)

    expect(fake.main.capture).not.toHaveBeenCalled()
  })
})

describe('captureAnswerEvenBeforeChoice', () => {
  it('sends an answer given before a choice cookieless, not through PostHog itself', () => {
    captureAnswerEvenBeforeChoice(answer)

    expect(fake.sendCookieless).toHaveBeenCalledWith(answer)
    expect(fake.main.capture).not.toHaveBeenCalled()
  })

  it.each(['granted', 'denied'] as const)(
    'sends an answer through PostHog itself once the visitor chose (%s)',
    (status) => {
      fake.main.status = status
      captureAnswerEvenBeforeChoice(answer)

      expect(fake.main.capture).toHaveBeenCalledOnce()
      expect(fake.sendCookieless).not.toHaveBeenCalled()
    },
  )

  it('sends nothing without PostHog, or for no event', () => {
    captureAnswerEvenBeforeChoice(null)
    fake.main.__loaded = false
    captureAnswerEvenBeforeChoice(answer)

    expect(fake.sendCookieless).not.toHaveBeenCalled()
    expect(fake.main.capture).not.toHaveBeenCalled()
  })
})
