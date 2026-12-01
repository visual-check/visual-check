import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyButton } from './copy-button'

const meta = {
  title: 'Components/CopyButton',
  component: CopyButton,
  args: { text: 'npx @visual-check/cli init', label: 'Copy the command' },
} satisfies Meta<typeof CopyButton>

export default meta

type Story = StoryObj<typeof meta>

/**
 * A code block's copy button, on the code block's bar. It says "copied" for a moment after a press.
 */
export const InCodeBar: Story = {
  render: (args) => (
    <div className="inline-flex rounded-lg bg-code px-4 py-2 type-label">
      <CopyButton {...args} />
    </div>
  ),
}
