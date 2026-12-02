import posthog from 'posthog-js'
// Registers the dead-clicks extension, so PostHog never loads it as a script.
import 'posthog-js/dist/dead-clicks-autocapture'
import { allowCookielessAnswers } from '@/analytics/cookieless-answer/cookieless-answer'
import { posthogOptions } from '@/analytics/posthog-config/posthog-config'

// Next runs this file in the browser before the page becomes interactive. Only the production deploy has the key.
const config = posthogOptions(process.env.NEXT_PUBLIC_POSTHOG_KEY)

if (config) {
  posthog.init(config.key, config.options)
  allowCookielessAnswers(config.key)
}
