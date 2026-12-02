import posthog from 'posthog-js'
import type { SiteEvent } from './events'

/**
 * Sends one of the site's events, the way PostHog sends the rest: with its id after the visitor accepted, cookieless
 * after they declined, and not at all before they choose. Without PostHog, as in a build without a key, it does
 * nothing.
 * @public
 */
export function capture(event: SiteEvent | null): void {
  if (event !== null && posthog.__loaded) {
    posthog.capture(event.name, event.properties)
  }
}
