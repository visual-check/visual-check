import type { Meta, StoryObj } from '@storybook/react-vite'
import { StorybookAddon } from './storybook-addon'

const meta = {
  title: 'Landing/Pictures/StorybookAddon',
  component: StorybookAddon,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof StorybookAddon>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Storybook with the checkout story open and the visual-check addon's panel under it, in its end state: a check found
 * two visual diffs and an update wrote their baselines.
 */
export const Default: Story = {}
