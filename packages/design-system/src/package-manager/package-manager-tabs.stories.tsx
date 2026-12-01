import type { Meta, StoryObj } from '@storybook/react-vite'
import { PackageManagerTabs } from './package-manager-tabs'

const meta = {
  title: 'Components/PackageManagerTabs',
  component: PackageManagerTabs,
} satisfies Meta<typeof PackageManagerTabs>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The picker with npm chosen, the default. The commands it changes are in the CommandBlock stories.
 */
export const Default: Story = {}

/**
 * The picker with Bun, the last tab, chosen.
 */
export const BunChosen: Story = { parameters: { packageManager: 'bun' } }

/**
 * Two pickers on one page: a choice in either one moves both.
 */
export const TwoPickers: Story = {
  render: () => (
    <div className="grid justify-items-start gap-4">
      <PackageManagerTabs />
      <PackageManagerTabs />
    </div>
  ),
}
