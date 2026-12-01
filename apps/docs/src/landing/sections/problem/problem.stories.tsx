import type { Meta, StoryObj } from '@storybook/react-vite'
import { Problem } from './problem'

const meta = {
  title: 'Landing/Sections/Problem',
  component: Problem,
} satisfies Meta<typeof Problem>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Why code review misses visual changes, then the hero's one-line change as code review shows it beside what visual-check shows.
 */
export const Default: Story = {}
