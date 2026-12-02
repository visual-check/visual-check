import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { textLink } from '../text-link/text-link'
import { ConsentBar } from './consent-bar'

const meta = {
  title: 'Components/ConsentBar',
  component: ConsentBar,
  parameters: { layout: 'fullscreen' },
  args: {
    titleId: 'consent-bar-title',
    title: 'Can we count your visit?',
    actions: (
      <>
        <Button variant="secondary">Decline</Button>
        <Button variant="secondary">Accept</Button>
      </>
    ),
    children: (
      <>
        We use PostHog to see which pages people read, so we know what to improve. If you accept, it sets a cookie to
        tell your visits apart. If you decline, it still counts the page view, without a cookie and without knowing it's
        you.{' '}
        <a href="#privacy" className={textLink}>
          Read the privacy page
        </a>
        .
      </>
    ),
  },
} satisfies Meta<typeof ConsentBar>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The consent bar across the bottom of the page, as the docs site shows it on a first visit: the question, why it
 * asks, a link to the privacy page, and Decline and Accept with the same weight. On a narrow screen the buttons wrap
 * under the text.
 */
export const Default: Story = {}

/**
 * The buttons hovered and pressed, forced with `is-hover` and `is-hover is-active`.
 */
export const ButtonStates: Story = {
  args: {
    actions: (
      <>
        <Button variant="secondary" className="is-hover">
          Decline
        </Button>
        <Button variant="secondary" className="is-hover is-active">
          Accept
        </Button>
      </>
    ),
  },
}
