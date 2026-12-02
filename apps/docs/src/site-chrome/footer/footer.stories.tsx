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
 * The footer at the end of every site page while PostHog runs: the logo, the licence, the links to the docs, GitHub,
 * npm and the privacy page, the "Cookie settings" button and the theme toggle. The consent island marks `<html
 * data-analytics>` when PostHog runs, which it never does here: the attribute on a wrapper shows the button the same
 * way.
 */
export const Default: Story = {
  decorators: [
    (Story) => (
      <div data-analytics="">
        <Story />
      </div>
    ),
  ],
}

/**
 * The footer without PostHog, as in PR previews and local builds: there's nothing to set, so "Cookie settings" is
 * hidden.
 */
export const WithoutAnalytics: Story = {}
