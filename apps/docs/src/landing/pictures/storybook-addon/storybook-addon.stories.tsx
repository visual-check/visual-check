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
 * The design system's Storybook with the Button's Default story open and the visual-check addon's panel under it, in
 * its end state: a check found a visual diff in each of its two modes and an update wrote their baselines.
 */
export const Default: Story = {}
