import type { Meta, StoryObj } from '@storybook/react-vite'
import { OrderSummary } from './order-summary'

const meta = {
  title: 'Landing/Pictures/OrderSummary',
  component: OrderSummary,
  parameters: { layout: 'padded' },
  args: { version: 'baseline' },
  argTypes: { version: { control: 'inline-radio', options: ['baseline', 'snapshot'] } },
} satisfies Meta<typeof OrderSummary>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The checkout story's order summary as its baseline holds it.
 */
export const Baseline: Story = {}

/**
 * The order summary as the snapshot caught it after the change: a firmer card outline and a wider pay button.
 */
export const Snapshot: Story = { args: { version: 'snapshot' } }

/**
 * Only the pixels that differ between the baseline and the snapshot, in the visual diff's magenta, as the addon's
 * viewer lays the two over each other.
 */
export const Diff: Story = {
  render: () => (
    <div className="grid">
      <OrderSummary diff version="baseline" className="col-start-1 row-start-1" />
      <OrderSummary diff version="snapshot" className="col-start-1 row-start-1" />
    </div>
  ),
}
