import { Button } from '@visual-check/design-system/button'
import { ConsentBar as SystemConsentBar } from '@visual-check/design-system/consent-bar'
import { textLink } from '@visual-check/design-system/text-link'
import {
  analyticsSwitchName,
  cookieSettingsId,
  cookieSettingsOpener,
} from '@/site-chrome/cookie-settings/cookie-settings'
import { ConsentIsland } from './consent-island'

/**
 * The consent bar's id.
 */
const consentBarId = 'consent-bar'

/**
 * The site's consent bar: the design system's `ConsentBar`, as prototype A, asking whether PostHog may count the
 * visit, with Decline and Accept. It comes first in the focus order after the skip link. It is in every page's HTML
 * but hidden; `ConsentIsland` shows it, through `<html data-consent-pending>`, only while PostHog runs and the visitor
 * hasn't chosen, and while it shows, the page's bottom is padded by its height (the app's site.css), so it never
 * covers the end of the page. The island also wires up the cookie settings dialog and its openers.
 * @public
 */
export function ConsentBar() {
  return (
    <>
      <SystemConsentBar
        id={consentBarId}
        titleId="consent-bar-title"
        title="Can we count your visit?"
        className="not-in-data-consent-pending:hidden"
        actions={
          <>
            <Button variant="secondary" data-consent-choice="decline">
              Decline
            </Button>
            <Button variant="secondary" data-consent-choice="accept">
              Accept
            </Button>
          </>
        }
      >
        We use PostHog to see which pages people read, so we know what to improve. If you accept, it sets a cookie to
        tell your visits apart. If you decline, it still counts the page view, without a cookie and without knowing it's
        you.{' '}
        <a href="/privacy" className={textLink}>
          Read the privacy page
        </a>
        .
      </SystemConsentBar>
      <ConsentIsland
        bar={consentBarId}
        dialog={cookieSettingsId}
        switchName={analyticsSwitchName}
        opener={cookieSettingsOpener}
      />
    </>
  )
}
