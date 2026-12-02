import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './switch'

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { 'aria-label': 'Analytics with PostHog' },
} satisfies Meta<typeof Switch>

export default meta

type Story = StoryObj<typeof meta>

/**
 * A switch that starts off. A click, Space or Enter turns it on.
 */
export const Off: Story = {}

/**
 * A switch that starts on: the track takes the primary action's colour and the thumb sits at the right.
 */
export const On: Story = { args: { defaultChecked: true } }

/**
 * Both states side by side, each beside the word for it, as the design system's preview shows them.
 */
export const States: Story = {
  render: () => (
    <div className="flex items-center gap-8 text-muted type-small">
      <span className="flex items-center gap-2">
        <Switch aria-labelledby="switch-off" />
        <span id="switch-off">Off</span>
      </span>
      <span className="flex items-center gap-2">
        <Switch defaultChecked aria-labelledby="switch-on" />
        <span id="switch-on">On</span>
      </span>
    </div>
  ),
}
