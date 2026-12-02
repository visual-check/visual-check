import posthog from 'posthog-js'
import { consentStatus } from '@/analytics/consent/consent'
import { sendCookieless } from '@/analytics/cookieless-answer/cookieless-answer'
import type { SiteEvent } from './events'

/**
 * Sends one of the site's events through the site's PostHog instance, the way PostHog sends the rest: with its id
 * after the visitor accepted, cookieless after they declined, and not at all before they choose. Without PostHog, as
 * in a build without a key, and for no event, it does nothing.
 * @public
 */
export function capture(event: SiteEvent | null): void {
  if (event !== null && posthog.__loaded) {
    posthog.capture(event.name, event.properties)
  }
}

/**
 * Sends an answer to "Was this page helpful?", even before the visitor chooses. Before a choice, it goes cookieless
 * from a second instance (`sendCookieless`), so the choice stays pending and the consent bar stays up. After a choice,
 * it goes the way of every other event (`capture`).
 * @public
 */
export function captureAnswerEvenBeforeChoice(event: SiteEvent | null): void {
  if (event !== null && consentStatus() === 'pending') {
    sendCookieless(event)
  } else {
    capture(event)
  }
}
