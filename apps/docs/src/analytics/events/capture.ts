import posthog, { type PostHog } from 'posthog-js'
import { cookielessOptions } from '@/analytics/posthog-config/posthog-config'
import type { SiteEvent } from './events'

/**
 * Sends one of the site's events, the way PostHog sends the rest: with its id after the visitor accepted, cookieless
 * after they declined, and not at all before they choose. Without PostHog, as in a build without a key, it does
 * nothing. `instance` is the PostHog instance that sends it, the site's own unless given.
 * @public
 */
export function capture(event: SiteEvent | null, instance: PostHog | undefined = posthog): void {
  if (event !== null && instance?.__loaded) {
    instance.capture(event.name, event.properties)
  }
}

/**
 * The name of the PostHog instance that sends answers given before a choice.
 */
const cookielessInstanceName = 'cookieless'

/**
 * The PostHog instance that sends answers given before a choice, started on the first such answer.
 */
let cookieless: PostHog | undefined

/**
 * The instance that sends answers given before a choice, started on the first call.
 */
function cookielessInstance(): PostHog | undefined {
  const config = cookielessOptions(process.env.NEXT_PUBLIC_POSTHOG_KEY)

  if (config !== null) {
    cookieless ??= posthog.init(config.key, config.options, cookielessInstanceName)
  }

  return cookieless
}

/**
 * Sends an answer to "Was this page helpful?". Before the visitor chooses, PostHog's own `capture` drops every event,
 * and nothing in its API sends one event without changing the choice, so a second instance (`cookielessOptions`),
 * started on the first such answer, sends it cookieless and keeps nothing in the browser. The choice stays pending and
 * the consent bar stays up. After a choice, the answer goes the way of every other event (`capture`).
 * @public
 */
export function captureAnswer(event: SiteEvent | null): void {
  const pending = posthog.__loaded && posthog.get_explicit_consent_status() === 'pending'

  capture(event, pending ? cookielessInstance() : posthog)
}
