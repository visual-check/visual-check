/**
 * The visitor's answer to PostHog, as `posthog.get_explicit_consent_status()` gives it: `pending` until they accept or
 * decline.
 * @public
 */
export type ConsentStatus = 'granted' | 'denied' | 'pending'

/**
 * What the visitor chose: `accept` opts in to PostHog's cookie, `decline` opts out, to cookieless events.
 * @public
 */
export type ConsentChoice = 'accept' | 'decline'

/**
 * The values the cookie settings' footer buttons close the dialog with: accept all, decline all, or save what the
 * analytics switch shows.
 * @public
 */
export type CookieSettingsValue = ConsentChoice | 'save'

/**
 * Whether the consent bar shows: only while PostHog runs and the visitor hasn't chosen. `null` is no PostHog, as in PR
 * previews, local builds and CI.
 * @public
 */
export function showsConsentBar(status: ConsentStatus | null): boolean {
  return status === 'pending'
}

/**
 * Whether the cookie settings' analytics switch starts on: only after the visitor accepted.
 * @public
 */
export function analyticsSwitchOn(status: ConsentStatus): boolean {
  return status === 'granted'
}

/**
 * What the cookie settings dialog's `returnValue` asks for once it closes: its footer buttons' `accept` and
 * `decline`, or for `save`, the analytics switch's state. The close button's `cancel`, Escape's `''` and anything else
 * change nothing (`null`).
 * @public
 */
export function choiceOnClose(returnValue: string, analyticsOn: boolean): ConsentChoice | null {
  switch (returnValue) {
    case 'accept':
      return 'accept'
    case 'decline':
      return 'decline'
    case 'save':
      return analyticsOn ? 'accept' : 'decline'
    default:
      return null
  }
}

/**
 * The prefix of the local storage key in which PostHog keeps the visitor's choice, `__ph_opt_in_out_<project key>`.
 */
const consentKeyPrefix = '__ph_opt_in_out_'

/**
 * Whether a `storage` event's key may have changed the visitor's choice: PostHog's choice key, or `null`, which says
 * another tab cleared the storage.
 * @public
 */
export function isConsentStorageKey(key: string | null): boolean {
  return key === null || key.startsWith(consentKeyPrefix)
}
