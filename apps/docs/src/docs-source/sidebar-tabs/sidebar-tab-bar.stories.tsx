import type { Meta, StoryObj } from '@storybook/react-vite'
import { SidebarTabBar } from './sidebar-tab-bar'

const meta = {
  title: 'Docs/SidebarTabBar',
  component: SidebarTabBar,
  // About as wide as the docs sidebar.
  decorators: [
    (Story) => (
      <div className="max-w-measure-narrow p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarTabBar>

export default meta

type Story = StoryObj<typeof meta>

/**
 * On a guide: Guides is current, the pill under it.
 */
export const Guides: Story = {
  args: {
    tabs: [
      { title: 'Guides', url: '/docs/getting-started', current: true },
      { title: 'Reference', url: '/docs/config', current: false },
    ],
  },
}

/**
 * On a reference page: Reference is current, the pill moved under it.
 */
export const Reference: Story = {
  args: {
    tabs: [
      { title: 'Guides', url: '/docs/getting-started', current: false },
      { title: 'Reference', url: '/docs/config', current: true },
    ],
  },
}
