import {
  analyticsSwitchOn,
  type ConsentChoice,
  type ConsentStatus,
  choiceOnClose,
  isConsentStorageKey,
  showsConsentBar,
} from '@/analytics/consent/consent-choice'
import { closestToTarget } from '@/event-target/event-target'

/**
 * The consent bar's id. Its buttons carry `data-consent-choice`, `accept` or `decline`.
 * @public
 */
export const consentBarId = 'consent-bar'

/**
 * The cookie settings dialog's id, which the wiring opens.
 * @public
 */
export const cookieSettingsId = 'cookie-settings'

/**
 * The name of the dialog's analytics switch, which the wiring reads and sets.
 * @public
 */
export const analyticsSwitchName = 'analytics'

/**
 * The selector of the buttons that open the cookie settings, such as the footer's "Cookie settings". The wiring
 * listens for clicks on them.
 * @public
 */
export const cookieSettingsOpener = '[data-cookie-settings-opener]'

/**
 * The visitor's consent, as PostHog keeps it.
 */
export interface Consent {
  /**
   * The visitor's answer, or `null` when PostHog isn't running.
   */
  status: () => ConsentStatus | null
  /**
   * Applies a choice at once.
   */
  apply: (choice: ConsentChoice) => void
}

/**
 * The parts of the markup the wiring works on.
 */
interface ConsentParts {
  /**
   * The consent bar.
   */
  bar: HTMLElement
  /**
   * The cookie settings dialog.
   */
  dialog: HTMLDialogElement
  /**
   * The dialog's analytics switch, if it has one.
   */
  analyticsSwitch: HTMLInputElement | null
}

/**
 * The bar's and the dialog's elements, or `null` when either is missing.
 */
function partsOf(): ConsentParts | null {
  const bar = document.getElementById(consentBarId)
  const dialog = document.getElementById(cookieSettingsId)

  if (bar === null || !(dialog instanceof HTMLDialogElement)) {
    return null
  }

  const analyticsSwitch = dialog.querySelector(`input[name="${analyticsSwitchName}"]`)

  return { bar, dialog, analyticsSwitch: analyticsSwitch instanceof HTMLInputElement ? analyticsSwitch : null }
}

/**
 * The choice the bar's button under `target` makes, if it is one of them.
 */
function barChoiceOf(target: EventTarget | null): ConsentChoice | null {
  const choice = closestToTarget(target, '[data-consent-choice]')?.getAttribute('data-consent-choice')

  return choice === 'accept' || choice === 'decline' ? choice : null
}

/**
 * Whether `target` is inside one of the buttons that open the cookie settings.
 */
function isOpener(target: EventTarget | null): boolean {
  return closestToTarget(target, cookieSettingsOpener) !== null
}

/**
 * The custom property on `<html>` that holds the bar's height while it shows. The app's site.css pads the page's
 * bottom by it, so the bar never covers the end of the page.
 */
const barHeightProperty = '--consent-bar-height'

/**
 * Keeps `--consent-bar-height` on `<html>` at the bar's height, as it changes with the window's width, and returns
 * what stops and removes it.
 */
function reserveRoom(bar: HTMLElement): () => void {
  const root = document.documentElement
  const observer = new ResizeObserver(() => {
    root.style.setProperty(barHeightProperty, `${bar.offsetHeight}px`)
  })

  observer.observe(bar)

  return () => {
    observer.disconnect()
    root.style.removeProperty(barHeightProperty)
  }
}

/**
 * Moves the focus to the page's main content without scrolling, as after a press on the bar's button that has just
 * hidden. `#main` takes `tabindex="-1"` first unless it has a tabindex, as the skip link's target, a `<main>` or an
 * `<article>`, isn't focusable otherwise.
 */
function focusMain() {
  const main = document.getElementById('main')

  if (main === null) {
    return
  }

  if (!main.hasAttribute('tabindex')) {
    main.setAttribute('tabindex', '-1')
  }

  main.focus({ preventScroll: true })
}

/**
 * Wires up the consent bar and the cookie settings over the server's markup, and returns what undoes it. Only when
 * PostHog runs, it marks `<html>` with `data-analytics`, which shows the buttons that open the cookie settings, and
 * with `data-consent-pending` while the visitor hasn't chosen, which shows the bar. While the bar shows, it keeps the
 * bar's height in `--consent-bar-height` on `<html>`. A choice made in another tab hides the bar here too.
 *
 * A press on the bar's Accept or Decline applies the choice, hides the bar and moves the focus to `#main`. An opener
 * empties the dialog's `returnValue`, since Escape leaves the last one, and sets its switch back to the saved choice,
 * since a closed form keeps what the visitor changed, before `showModal()`. Once the dialog closes, its `returnValue`
 * and switch say what to apply, if anything, and any choice hides the bar. The dialog returns the focus to its opener.
 */
export function startConsent(consent: Consent): () => void {
  const root = document.documentElement
  const status = consent.status()
  const parts = partsOf()

  if (status === null || parts === null) {
    return () => {}
  }

  const { bar, dialog, analyticsSwitch } = parts
  let releaseRoom: (() => void) | null = null

  function setPending(pending: boolean) {
    root.toggleAttribute('data-consent-pending', pending)

    if (pending && releaseRoom === null) {
      releaseRoom = reserveRoom(bar)
    } else if (!pending && releaseRoom !== null) {
      releaseRoom()
      releaseRoom = null
    }
  }

  function choose(choice: ConsentChoice) {
    consent.apply(choice)
    setPending(false)
  }

  function onBarClick(event: MouseEvent) {
    const choice = barChoiceOf(event.target)

    if (choice !== null) {
      choose(choice)
      focusMain()
    }
  }

  function onDocumentClick(event: MouseEvent) {
    if (dialog.open || !isOpener(event.target)) {
      return
    }

    dialog.returnValue = ''

    if (analyticsSwitch !== null) {
      analyticsSwitch.checked = analyticsSwitchOn(consent.status() ?? 'pending')
    }

    dialog.showModal()
  }

  function onDialogClose() {
    const choice = choiceOnClose(dialog.returnValue, analyticsSwitch?.checked ?? false)

    if (choice !== null) {
      choose(choice)
    }
  }

  function onStorage(event: StorageEvent) {
    if (isConsentStorageKey(event.key)) {
      setPending(showsConsentBar(consent.status()))
    }
  }

  root.toggleAttribute('data-analytics', true)
  setPending(showsConsentBar(status))
  bar.addEventListener('click', onBarClick)
  document.addEventListener('click', onDocumentClick)
  dialog.addEventListener('close', onDialogClose)
  window.addEventListener('storage', onStorage)

  return () => {
    bar.removeEventListener('click', onBarClick)
    document.removeEventListener('click', onDocumentClick)
    dialog.removeEventListener('close', onDialogClose)
    window.removeEventListener('storage', onStorage)
    setPending(false)
    root.removeAttribute('data-analytics')
  }
}
