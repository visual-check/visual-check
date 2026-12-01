import type { Meta, StoryObj } from '@storybook/react-vite'
import { withThemeContext } from '../../storybook/theme'
import { ThemeToggle } from './theme-toggle'

const meta = {
  title: 'Components/ThemeToggle',
  component: ThemeToggle,
  decorators: [withThemeContext],
} satisfies Meta<typeof ThemeToggle>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The icon button that switches between light and dark, as a page header holds it. Its accessible name is the other
 * theme from the toolbar's: "Switch to dark theme" in light.
 */
export const Default: Story = {}

/**
 * The toggle hovered, forced with `is-hover`: its icon pops and tilts.
 */
export const Hover: Story = { args: { className: 'is-hover' } }
