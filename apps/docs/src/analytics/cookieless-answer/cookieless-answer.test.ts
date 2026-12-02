import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SiteEvent } from '@/analytics/events/events'

/**
 * Stand-ins for PostHog's main instance and the cookieless one `posthog.init(…, 'cookieless')` starts.
 */
const fake = vi.hoisted(() => {
  const cookieless = { capture: vi.fn() }
  const main = { capture: vi.fn(), init: vi.fn(() => cookieless) }

  return { main, cookieless }
})

vi.mock('posthog-js', () => ({ default: fake.main }))

const answer: SiteEvent = { name: 'page_helpful_answered', properties: { helpful: true, path: '/docs' } }

beforeEach(() => {
  vi.resetModules()
  fake.main.init.mockClear()
  fake.cookieless.capture.mockClear()
})

describe('sendCookieless', () => {
  it("sends from one cookieless instance, started on the first event with the main instance's key", async () => {
    const { allowCookielessAnswers, sendCookieless } = await import('./cookieless-answer')

    allowCookielessAnswers('phc_test')
    sendCookieless(answer)
    sendCookieless(answer)

    expect(fake.main.init).toHaveBeenCalledOnce()
    expect(fake.main.init).toHaveBeenCalledWith(
      'phc_test',
      expect.objectContaining({ cookieless_mode: 'always', persistence: 'memory' }),
      'cookieless',
    )
    expect(fake.cookieless.capture).toHaveBeenCalledTimes(2)
    expect(fake.cookieless.capture).toHaveBeenCalledWith('page_helpful_answered', { helpful: true, path: '/docs' })
    expect(fake.main.capture).not.toHaveBeenCalled()
  })

  it('starts nothing and sends nothing before the main instance started, as in a build without a key', async () => {
    const { sendCookieless } = await import('./cookieless-answer')

    sendCookieless(answer)

    expect(fake.main.init).not.toHaveBeenCalled()
    expect(fake.cookieless.capture).not.toHaveBeenCalled()
  })
})
