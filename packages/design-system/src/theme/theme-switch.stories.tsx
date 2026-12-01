import type { Meta, StoryObj } from '@storybook/react-vite'
import { withThemeContext } from '../../storybook/theme'
import { ThemeSwitch } from './theme-switch'

const meta = {
  title: 'Components/ThemeSwitch',
  component: ThemeSwitch,
  decorators: [withThemeContext],
} satisfies Meta<typeof ThemeSwitch>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The toggle's behaviour without its look: a plain button whose accessible name is the theme it switches to.
 * `ThemeToggle` gives it the icon button's look.
 */
export const Default: Story = {
  args: { children: 'Switch theme', className: 'rounded-md border border-strong px-3 py-1 type-ui-sm' },
}
