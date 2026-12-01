import type { Meta, StoryObj } from '@storybook/react-vite'
import { firstRun } from '@/landing/data/first-run'
import { FirstRunTerminal } from './first-run-terminal'

const meta = {
  title: 'Landing/Pictures/FirstRunTerminal',
  component: FirstRunTerminal,
  parameters: { layout: 'padded' },
  args: { rows: 16, phoneRows: 10, ...firstRun() },
} satisfies Meta<typeof FirstRunTerminal>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The first-run terminal in its end state, as "How it works" shows it: the session's last 16 lines after init, the
 * update script and the check script, and 10 on phones.
 */
export const Default: Story = {}
