'use client'

import { useEffect } from 'react'
import { capture } from '@/analytics/events/capture'
import { startCopyEvents } from './copy-events'

/**
 * Counts the copies on every page (`startCopyEvents`), through PostHog. It renders nothing, and without PostHog it
 * sends nothing.
 * @public
 */
export function CopyEventsIsland() {
  useEffect(() => startCopyEvents(capture), [])

  return null
}
