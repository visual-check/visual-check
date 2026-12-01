import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProductText } from './product-text'

const meta = {
  title: 'Landing/Sections/ProductText',
  component: ProductText,
  parameters: { layout: 'padded' },
  args: {
    text: 'visual-check snapshots every story, and a line that wraps never breaks visual-check’s name at its hyphen.',
  },
  decorators: [
    (Story) => (
      <p className="max-w-measure-narrow type-body-lg">
        <Story />
      </p>
    ),
  ],
} satisfies Meta<typeof ProductText>

export default meta

type Story = StoryObj<typeof meta>

/**
 * A sentence in a narrow column whose lines wrap around visual-check's name, which stays whole on one line.
 */
export const Default: Story = {}
