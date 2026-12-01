import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonChange } from '@/landing/data/button-change'
import { withDemoColumn } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { ButtonPlates, ButtonPlatesCaption, ButtonPlatesInRegister } from './button-plates'

const meta = {
  title: 'Landing/Pictures/ButtonPlates',
  component: ButtonPlates,
  parameters: { layout: 'padded' },
  decorators: [withDemoColumn],
  args: buttonChange.button,
} satisfies Meta<typeof ButtonPlates>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The hero's plates in their end state: the Button story's baseline in cyan and its snapshot in magenta, printed on
 * top of each other, with the changed pixels counted.
 */
export const Default: Story = {}

/**
 * The plates in register, as the features show them: the snapshots from three computers match the baseline exactly.
 */
export const InRegister: Story = {
  render: () => <ButtonPlatesInRegister />,
}

/**
 * The caption under the hero's plates, which says what changed and why it counts.
 */
export const Caption: Story = {
  render: (args) => (
    <p className="max-w-measure text-muted type-small">
      <ButtonPlatesCaption {...args} padding={buttonChange.padding} />
    </p>
  ),
}
