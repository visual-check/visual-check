import { Button } from '@visual-check/design-system/button'
import { cn } from '@visual-check/design-system/class-names'
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogForm,
  DialogHeader,
  DialogSettings,
  Setting,
} from '@visual-check/design-system/dialog'
import type { CookieSettingsValue } from '@/analytics/consent/consent-choice'
import { analyticsSwitchName, cookieSettingsId } from '@/site-chrome/consent-bar/consent-wiring'

/**
 * The dialog's footer buttons, in order. Each closes the dialog with its value as the `returnValue`, which
 * `choiceOnClose` reads. Saving is the one primary action.
 */
const footerButtons: { value: CookieSettingsValue; label: string; variant: 'primary' | 'secondary' }[] = [
  { value: 'decline', label: 'Decline all', variant: 'secondary' },
  { value: 'accept', label: 'Accept all', variant: 'secondary' },
  { value: 'save', label: 'Save choice', variant: 'primary' },
]

/**
 * The cookie settings, the design system's `Dialog`, as in its story: what the site keeps in the browser, which is
 * always on, and a switch for analytics with PostHog. Each footer button closes it with its value as the dialog's
 * `returnValue`: `decline`, `accept` or `save`. The consent island opens it with the switch set to the visitor's choice
 * and applies what they chose once it closes. It is in every page's HTML, closed.
 * @public
 */
export function CookieSettings() {
  return (
    <Dialog id={cookieSettingsId} aria-labelledby="cookie-settings-title" aria-describedby="cookie-settings-body">
      <DialogHeader id="cookie-settings-title" closeLabel="Close cookie settings">
        Cookie settings
      </DialogHeader>
      <DialogBody id="cookie-settings-body">
        You can change this whenever you like with Cookie settings, in the footer or at the bottom of the docs sidebar.
        It takes effect straight away.
      </DialogBody>
      <DialogForm>
        <DialogSettings>
          <Setting
            title="Settings this site remembers"
            state="Always on"
            note="Your theme and package manager, which your browser keeps so the pages look the way you left them. Only this site's pages read them."
          />
          <Setting
            id="cookie-settings-analytics"
            title="Analytics with PostHog"
            toggle={{ name: analyticsSwitchName }}
            note="When this is on, a cookie tells your visits apart, so we can see how people move through the docs. When it's off, your visits are still counted, without a cookie and without telling one visitor from another."
          />
        </DialogSettings>
        <DialogFooter>
          {footerButtons.map((button) => (
            <Button key={button.value} type="submit" value={button.value} variant={button.variant}>
              {button.label}
            </Button>
          ))}
        </DialogFooter>
      </DialogForm>
    </Dialog>
  )
}

/**
 * The "Cookie settings" button's props.
 */
interface CookieSettingsButtonProps {
  /**
   * The button's look, such as the footer's links'. Fumadocs' sidebar styles its own by where it sits.
   */
  className?: string
}

/**
 * A button that opens the cookie settings, wired by the consent island through `cookieSettingsOpener`. It hides itself
 * until the island marks `<html data-analytics>`: without PostHog there's nothing to set.
 * @public
 */
export function CookieSettingsButton({ className }: CookieSettingsButtonProps) {
  return (
    <button
      type="button"
      className={cn('not-in-data-analytics:hidden', className)}
      aria-haspopup="dialog"
      aria-controls={cookieSettingsId}
      data-cookie-settings-opener=""
    >
      Cookie settings
    </button>
  )
}
