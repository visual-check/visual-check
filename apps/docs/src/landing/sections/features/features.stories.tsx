import type { Meta, StoryObj } from '@storybook/react-vite'
import { Features } from './features'

const meta = {
  title: 'Landing/Sections/Features',
  component: Features,
} satisfies Meta<typeof Features>

export default meta

type Story = StoryObj<typeof meta>

/**
 * What visual-check does for you, feature by feature, with the plates in register.
 */
export const Default: Story = {}
