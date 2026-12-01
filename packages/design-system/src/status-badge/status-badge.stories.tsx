import type { Meta, StoryObj } from '@storybook/react-vite'
import { BadgeRow, StatusBadge } from './status-badge'

const meta = {
  title: 'Components/StatusBadge',
  component: StatusBadge,
  args: { status: 'passed' },
  argTypes: {
    status: { control: 'inline-radio', options: ['passed', 'changed', 'missing', 'flaky', 'failed', 'orphan'] },
  },
} satisfies Meta<typeof StatusBadge>

export default meta

type Story = StoryObj<typeof meta>

/**
 * One badge, with its state in the controls.
 */
export const Default: Story = {}

/**
 * Every state a snapshot can be in, each with its glyph, its word and its tone.
 */
export const States: Story = {
  render: () => (
    <BadgeRow>
      <StatusBadge status="passed" />
      <StatusBadge status="changed" />
      <StatusBadge status="missing" />
      <StatusBadge status="flaky" />
      <StatusBadge status="failed" />
      <StatusBadge status="orphan" />
    </BadgeRow>
  ),
}

/**
 * A run summary: how many snapshots are in each state, in the order the CLI prints them.
 */
export const RunSummary: Story = {
  render: () => (
    <BadgeRow>
      <StatusBadge status="passed" count={412} />
      <StatusBadge status="changed" count={3} />
      <StatusBadge status="missing" count={1} />
      <StatusBadge status="orphan" count={2}>
        orphans
      </StatusBadge>
    </BadgeRow>
  ),
}
