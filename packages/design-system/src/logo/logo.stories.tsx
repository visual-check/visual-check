import type { Meta, StoryObj } from '@storybook/react-vite'
import { Logo } from './logo'

const meta = {
  title: 'Components/Logo',
  component: Logo,
} satisfies Meta<typeof Logo>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The horizontal logo at the header's top-row height, in the version that matches the theme.
 */
export const Default: Story = {}

/**
 * The smallest size, for the header bar and the docs sidebar.
 */
export const Small: Story = { args: { size: 'sm' } }
