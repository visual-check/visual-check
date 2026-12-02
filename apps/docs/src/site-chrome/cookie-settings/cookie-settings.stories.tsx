import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect } from 'react'
import { analyticsSwitchName, cookieSettingsId } from '@/site-chrome/consent-bar/consent-wiring'
import { CookieSettings } from './cookie-settings'

/**
 * The cookie settings, opened with `showModal()` as soon as the story renders, with the analytics switch set as the
 * consent island sets it, so the scrim covers the page and the dialog sits still in the middle of it. `showModal()`
 * puts the focus on the close button; the story takes it away again, so the snapshot shows the dialog as it looks to a
 * mouse user.
 */
function OpenCookieSettings({
  analytics,
}: {
  /**
   * Whether the analytics switch is on, as after the visitor accepted.
   */
  analytics: boolean
}) {
  useEffect(() => {
    const dialog = document.getElementById(cookieSettingsId)
    const analyticsSwitch = dialog?.querySelector(`input[name="${analyticsSwitchName}"]`)

    if (!(dialog instanceof HTMLDialogElement)) {
      return
    }

    if (analyticsSwitch instanceof HTMLInputElement) {
      analyticsSwitch.checked = analytics
    }

    dialog.showModal()

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }

    return () => dialog.close()
  }, [analytics])

  return <CookieSettings />
}

const meta = {
  title: 'Site chrome/CookieSettings',
  component: OpenCookieSettings,
  args: { analytics: false },
} satisfies Meta<typeof OpenCookieSettings>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The cookie settings open over the scrim, as the footer's "Cookie settings" opens them for a visitor who declined:
 * analytics off.
 */
export const AnalyticsOff: Story = {}

/**
 * The same dialog for a visitor who accepted: analytics on.
 */
export const AnalyticsOn: Story = { args: { analytics: true } }
