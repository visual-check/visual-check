import type { Meta, StoryObj } from '@storybook/react-vite'
import { Faq } from './faq'

const meta = {
  title: 'Landing/Sections/FAQ',
  component: Faq,
} satisfies Meta<typeof Faq>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The questions people ask before they run init, every answer shown, in two columns from the md breakpoint.
 */
export const Default: Story = {}
