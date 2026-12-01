import type { Meta, StoryObj } from '@storybook/react-vite'
import { withThemeContext } from '@visual-check/design-system/storybook/theme'
import { Footer } from './footer'

const meta = {
  title: 'Site chrome/Footer',
  component: Footer,
  decorators: [withThemeContext],
} satisfies Meta<typeof Footer>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The footer at the end of every site page: the logo, the licence, the links to the docs, GitHub and npm, and the
 * theme toggle.
 */
export const Default: Story = {}
