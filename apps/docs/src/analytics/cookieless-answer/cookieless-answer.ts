import posthog, { type PostHog } from 'posthog-js'
import type { SiteEvent } from '@/analytics/events/events'
import { cookielessOptions } from '@/analytics/posthog-config/posthog-config'

/**
 * The name of the PostHog instance that sends answers given before a choice.
 */
const instanceName = 'cookieless'

/**
 * The key of the project the main instance sends to, once it started. `null` before, and in a build without a key.
 */
let projectKey: string | null = null

/**
 * The instance that sends answers given before a choice, started on the first such answer.
 */
let instance: PostHog | undefined

/**
 * Lets `sendCookieless` send to the project with `key`, the one the main instance started with.
 * instrumentation-client.ts calls it right after `posthog.init`; until then, and in a build without a key, nothing is
 * sent.
 * @public
 */
export function allowCookielessAnswers(key: string): void {
  projectKey = key
}

/**
 * Sends `event` from a second PostHog instance (`cookielessOptions`), started on the first call, cookieless and keeping
 * nothing in the browser, so the visitor's choice stays pending. Before a choice, PostHog's own `capture` drops every
 * event, and nothing in its API sends one event without changing the choice. Until `allowCookielessAnswers`, it sends
 * nothing.
 * @public
 */
export function sendCookieless(event: SiteEvent): void {
  if (projectKey === null) {
    return
  }

  instance ??= posthog.init(projectKey, cookielessOptions(), instanceName)
  instance?.capture(event.name, event.properties)
}
