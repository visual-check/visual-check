import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef } from 'react'
import { Button } from '../button/button'
import { Dialog, DialogBody, DialogFooter, DialogForm, DialogHeader, DialogSettings, Setting } from './dialog'

/**
 * The cookie settings, opened with `showModal()` as soon as the story renders, so the scrim covers the page and the
 * dialog sits still in the middle of it. `showModal()` puts the focus on the close button; unless `focused`, the story
 * takes it away again, so the snapshot shows the dialog as it looks to a mouse user.
 */
function CookieSettings({
  analytics,
  focused,
}: {
  /**
   * Whether the analytics switch starts on.
   */
  analytics: boolean
  /**
   * Whether the close button keeps the focus `showModal()` gives it.
   */
  focused: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()

    if (!focused && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
  }, [focused])

  return (
    <Dialog ref={dialog} aria-labelledby="cookie-settings-title" aria-describedby="cookie-settings-body">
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
            toggle={{ name: 'analytics', defaultChecked: analytics }}
            note="When this is on, a cookie tells your visits apart, so we can see how people move through the docs. When it's off, your visits are still counted, without a cookie and without telling one visitor from another."
          />
        </DialogSettings>
        <DialogFooter>
          <Button type="submit" value="decline" variant="secondary">
            Decline all
          </Button>
          <Button type="submit" value="accept" variant="secondary">
            Accept all
          </Button>
          <Button type="submit" value="save">
            Save choice
          </Button>
        </DialogFooter>
      </DialogForm>
    </Dialog>
  )
}

const meta = {
  title: 'Components/Dialog',
  component: CookieSettings,
  args: { analytics: false, focused: false },
} satisfies Meta<typeof CookieSettings>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The cookie settings dialog, open over the scrim, with analytics off. Escape or the close button closes it.
 */
export const CookieSettingsOff: Story = {}

/**
 * The same dialog with analytics on.
 */
export const CookieSettingsOn: Story = { args: { analytics: true } }

/**
 * The dialog as it opens from the keyboard: `showModal()` puts the focus on the close button, which shows the ring.
 */
export const CookieSettingsFocused: Story = { args: { focused: true } }
