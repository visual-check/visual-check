import type { Meta, StoryObj } from '@storybook/react-vite'
import { ConsentBar } from './consent-bar'

const meta = {
  title: 'Site chrome/ConsentBar',
  component: ConsentBar,
  // The island shows the bar through `<html data-consent-pending>` only when PostHog runs, which it never does here: the
  // attribute on a wrapper shows it the same way.
  decorators: [
    (Story) => (
      <div data-consent-pending="">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConsentBar>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The consent bar across the bottom of the page, as a first visit shows it while PostHog runs: the question, why we
 * ask, a link to the privacy page, and Decline and Accept with the same weight. On a phone the buttons wrap under the
 * text.
 */
export const Shown: Story = {}
