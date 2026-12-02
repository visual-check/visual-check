'use client'

import { useEffect } from 'react'
import { capture } from '@/analytics/events/capture'
import { pageNotFound } from '@/analytics/events/events'

/**
 * Sends `page_not_found` once the page-not-found page loads, with the path asked for and the page that sent the
 * reader. It renders nothing, and without PostHog it sends nothing.
 * @public
 */
export function NotFoundEvent() {
  useEffect(() => {
    capture(pageNotFound(location.pathname, document.referrer))
  }, [])

  return null
}
