import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SiteEvent } from './events'

/**
 * Stand-ins for PostHog's main instance and the cookieless one `posthog.init(…, 'cookieless')` starts.
 */
const fake = vi.hoisted(() => {
  const cookieless = { __loaded: true, capture: vi.fn() }
  const main = {
    __loaded: true,
    status: 'pending' as 'pending' | 'granted' | 'denied',
    capture: vi.fn(),
    get_explicit_consent_status: () => main.status,
    init: vi.fn(() => cookieless),
  }

  return { main, cookieless }
})

vi.mock('posthog-js', () => ({ default: fake.main }))

const answer: SiteEvent = { name: 'page_helpful_answered', properties: { helpful: true, path: '/docs' } }

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test')
  fake.main.__loaded = true
  fake.main.status = 'pending'
  fake.main.capture.mockClear()
  fake.main.init.mockClear()
  fake.cookieless.capture.mockClear()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('capture', () => {
  it('sends an event through PostHog', async () => {
    const { capture } = await import('./capture')

    capture(answer)

    expect(fake.main.capture).toHaveBeenCalledWith('page_helpful_answered', { helpful: true, path: '/docs' })
  })

  it('sends nothing without PostHog, or for no event', async () => {
    const { capture } = await import('./capture')

    capture(null)
    fake.main.__loaded = false
    capture(answer)

    expect(fake.main.capture).not.toHaveBeenCalled()
  })
})

describe('captureAnswer', () => {
  it('sends an answer given before a choice from one cookieless instance, started on the first answer', async () => {
    const { captureAnswer } = await import('./capture')

    captureAnswer(answer)
    captureAnswer(answer)

    expect(fake.main.init).toHaveBeenCalledOnce()
    expect(fake.main.init).toHaveBeenCalledWith(
      'phc_test',
      expect.objectContaining({ cookieless_mode: 'always', persistence: 'memory' }),
      'cookieless',
    )
    expect(fake.cookieless.capture).toHaveBeenCalledTimes(2)
    expect(fake.main.capture).not.toHaveBeenCalled()
  })

  it.each(['granted', 'denied'] as const)(
    'sends an answer through PostHog itself once the visitor chose (%s)',
    async (status) => {
      const { captureAnswer } = await import('./capture')

      fake.main.status = status
      captureAnswer(answer)

      expect(fake.main.capture).toHaveBeenCalledOnce()
      expect(fake.main.init).not.toHaveBeenCalled()
    },
  )

  it('sends nothing without PostHog', async () => {
    const { captureAnswer } = await import('./capture')

    fake.main.__loaded = false
    captureAnswer(answer)

    expect(fake.main.init).not.toHaveBeenCalled()
    expect(fake.main.capture).not.toHaveBeenCalled()
  })
})
