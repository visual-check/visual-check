'use client'

import { useEffect } from 'react'
import { captureAnswerEvenBeforeChoice } from '@/analytics/events/capture'
import { pageFeedback } from '@/analytics/events/events'
import { startPageFeedback } from './page-feedback-wiring'

/**
 * The behaviour of "Was this page helpful?" (`startPageFeedback`), over the markup the server renders in the section
 * with the id `section`. It renders nothing. It sends each answer through PostHog, cookieless before the visitor
 * chooses (`captureAnswerEvenBeforeChoice`).
 * @public
 */
export function PageFeedbackIsland({ section }: { section: string }) {
  useEffect(() => {
    const element = document.getElementById(section)

    if (element === null) {
      return
    }

    return startPageFeedback(element, (feedback) => {
      captureAnswerEvenBeforeChoice(pageFeedback(feedback, location.pathname))
    })
  }, [section])

  return null
}
