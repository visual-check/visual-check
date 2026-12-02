import {
  analyticsSwitchOn,
  type ConsentChoice,
  type ConsentStatus,
  choiceOnClose,
  showsConsentBar,
} from '@/analytics/consent/consent-choice'

/**
 * Where the wiring finds the server's markup.
 * @public
 */
export interface ConsentMarkup {
  /**
   * The consent bar's id. Its buttons carry `data-consent-choice`, `accept` or `decline`.
   */
  bar: string
  /**
   * The cookie settings dialog's id.
   */
  dialog: string
  /**
   * The name of the dialog's analytics switch.
   */
  switchName: string
  /**
   * The selector of the buttons that open the dialog, such as the footer's "Cookie settings".
   */
  opener: string
}

/**
 * The visitor's consent, as PostHog keeps it.
 * @public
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
function partsOf(markup: ConsentMarkup): ConsentParts | null {
  const bar = document.getElementById(markup.bar)
  const dialog = document.getElementById(markup.dialog)

  if (bar === null || !(dialog instanceof HTMLDialogElement)) {
    return null
  }

  const analyticsSwitch = dialog.querySelector(`input[name="${markup.switchName}"]`)

  return { bar, dialog, analyticsSwitch: analyticsSwitch instanceof HTMLInputElement ? analyticsSwitch : null }
}

/**
 * The choice the bar's button under `target` makes, if it is one of them.
 */
function barChoiceOf(target: EventTarget | null): ConsentChoice | null {
  const button = target instanceof Element ? target.closest('[data-consent-choice]') : null
  const choice = button?.getAttribute('data-consent-choice')

  return choice === 'accept' || choice === 'decline' ? choice : null
}

/**
 * Whether `target` is inside one of the buttons `opener` selects.
 */
function isOpener(target: EventTarget | null, opener: string): boolean {
  return target instanceof Element && target.closest(opener) !== null
}

/**
 * Wires up the consent bar and the cookie settings over the server's markup, and returns what undoes it. Only when
 * PostHog runs, it marks `<html>` with `data-analytics`, which shows the buttons that open the cookie settings, and
 * with `data-consent-pending` while the visitor hasn't chosen, which shows the bar.
 *
 * A press on the bar's Accept or Decline applies the choice and hides the bar; the focus leaves the hidden button, so
 * the next Tab goes on from the bar's place. An opener empties the dialog's `returnValue`, since Escape leaves the last
 * one, and sets its switch back to the saved choice, since a closed form keeps what the visitor changed, before
 * `showModal()`. Once the dialog closes, its `returnValue` and switch say what to apply, if anything, and any choice
 * hides the bar.
 * @public
 */
export function startConsent(markup: ConsentMarkup, consent: Consent): () => void {
  const root = document.documentElement
  const status = consent.status()
  const parts = partsOf(markup)

  if (status === null || parts === null) {
    return () => {}
  }

  const { bar, dialog, analyticsSwitch } = parts

  function choose(choice: ConsentChoice) {
    consent.apply(choice)

    if (bar.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }

    root.removeAttribute('data-consent-pending')
  }

  function onBarClick(event: MouseEvent) {
    const choice = barChoiceOf(event.target)

    if (choice !== null) {
      choose(choice)
    }
  }

  function onDocumentClick(event: MouseEvent) {
    if (dialog.open || !isOpener(event.target, markup.opener)) {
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

  root.toggleAttribute('data-analytics', true)
  root.toggleAttribute('data-consent-pending', showsConsentBar(status))
  bar.addEventListener('click', onBarClick)
  document.addEventListener('click', onDocumentClick)
  dialog.addEventListener('close', onDialogClose)

  return () => {
    bar.removeEventListener('click', onBarClick)
    document.removeEventListener('click', onDocumentClick)
    dialog.removeEventListener('close', onDialogClose)
    root.removeAttribute('data-analytics')
    root.removeAttribute('data-consent-pending')
  }
}
