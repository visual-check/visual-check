import type { PostHogConfig } from 'posthog-js'

/**
 * The path on the site that PostHog's requests go to. Next rewrites it to PostHog's EU host.
 */
const proxyPath = '/ingest'

/**
 * PostHog's EU ingest host, which takes the events.
 */
const euApiHost = 'https://eu.i.posthog.com'

/**
 * The options `posthog.init` gets, for the build's `NEXT_PUBLIC_POSTHOG_KEY`, or `null` without a key: PR previews,
 * local builds and CI never start PostHog, so they send nothing.
 *
 * Until the visitor chooses, PostHog stores nothing in the browser and sends nothing (`cookieless_mode: 'on_reject'`).
 * After accepting, it keeps its usual cookie and localStorage; after declining, it sends cookieless events only. It
 * records page views, Next's client-side navigations included, page leaves with their scroll depth, autocaptured
 * clicks, rage clicks (with the `defaults` date's ignore lists) and dead clicks. It records no sessions and shows no surveys, and the options turn off what the
 * site doesn't use, so the project's settings can't switch it on.
 * @public
 */
export function posthogOptions(key: string | undefined): { key: string; options: Partial<PostHogConfig> } | null {
  if (!key) {
    return null
  }

  return {
    key,
    options: {
      api_host: proxyPath,
      ui_host: 'https://eu.posthog.com',
      defaults: '2026-08-30',
      cookieless_mode: 'on_reject',
      capture_pageview: 'history_change',
      capture_pageleave: true,
      autocapture: true,
      capture_dead_clicks: true,
      disable_session_recording: true,
      disable_surveys: true,
      disable_product_tours: true,
      disable_conversations: true,
      capture_heatmaps: false,
      capture_exceptions: false,
      capture_performance: false,
      // The site uses no feature flags. Without this, PostHog asks /flags on every page, before the visitor chooses too.
      // It also skips the remote config, so the PostHog project's settings never apply here: these options decide.
      advanced_disable_flags: true,
      // The dead-clicks extension is bundled (instrumentation-client.ts imports it), so PostHog loads no script.
      disable_external_dependency_loading: true,
    },
  }
}

/**
 * The options of a second, named PostHog instance that sends an answer to "Was this page helpful?" given before the
 * visitor chooses, or `null` without a key. It sends each event cookieless (`cookieless_mode: 'always'`) and keeps
 * nothing in the browser (`persistence: 'memory'`), so it never changes the visitor's choice or the main instance's
 * state. It records nothing on its own: no page views, page leaves, clicks or test-user mark. It sends each event at
 * once, unbatched.
 * @public
 */
export function cookielessOptions(key: string | undefined): { key: string; options: Partial<PostHogConfig> } | null {
  const config = posthogOptions(key)

  if (config === null) {
    return null
  }

  return {
    key: config.key,
    options: {
      ...config.options,
      cookieless_mode: 'always',
      persistence: 'memory',
      capture_pageview: false,
      capture_pageleave: false,
      autocapture: false,
      capture_dead_clicks: false,
      rageclick: false,
      request_batching: false,
      // On localhost PostHog would first send a `$set` that marks the visitor as a test user: one event, nothing else.
      internal_or_test_user_hostname: null,
    },
  }
}

/**
 * The rewrite that sends PostHog's requests through the site's own domain, so ad blockers that block PostHog's
 * domains don't drop them. PostHog loads no script and no remote config here, so its EU assets host needs none.
 * @public
 */
export function posthogRewrites(): { source: string; destination: string }[] {
  return [{ source: `${proxyPath}/:path*`, destination: `${euApiHost}/:path*` }]
}
