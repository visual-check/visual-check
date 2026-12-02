'use client'

import { useEffect } from 'react'
import { applyConsent, consentStatus } from '@/analytics/consent/consent'
import { startConsent } from './consent-wiring'

/**
 * The consent bar's and the cookie settings' behaviour (`startConsent`), over markup the server renders, so React
 * never re-renders it. It renders nothing. PostHog's consent comes from instrumentation-client.ts's `posthog.init`,
 * which runs before the page is interactive, so this effect sees PostHog started, or never started without a key.
 */
export function ConsentIsland() {
  useEffect(() => startConsent({ status: consentStatus, apply: applyConsent }), [])

  return null
}
