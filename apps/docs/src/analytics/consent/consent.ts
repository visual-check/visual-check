import posthog from 'posthog-js'
import type { ConsentChoice, ConsentStatus } from './consent-choice'

/**
 * The visitor's answer to PostHog, or `null` when PostHog isn't running: a build without `NEXT_PUBLIC_POSTHOG_KEY`.
 * instrumentation-client.ts starts PostHog before the page is interactive, so a client component's effect sees it
 * started.
 * @public
 */
export function consentStatus(): ConsentStatus | null {
  return posthog.__loaded ? posthog.get_explicit_consent_status() : null
}

/**
 * Applies the visitor's choice at once. Accepting opts in: PostHog sets its cookie and sends events with its id.
 * Declining opts out: PostHog keeps only the choice in local storage and sends cookieless events. PostHog saves the
 * choice itself.
 * @public
 */
export function applyConsent(choice: ConsentChoice): void {
  if (choice === 'accept') {
    posthog.opt_in_capturing()
  } else {
    posthog.opt_out_capturing()
  }
}
