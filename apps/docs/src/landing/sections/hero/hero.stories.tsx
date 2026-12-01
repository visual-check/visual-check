import type { Meta, StoryObj } from '@storybook/react-vite'
import { scenesSettled } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { Hero } from './hero'

const meta = {
  title: 'Landing/Sections/Hero',
  component: Hero,
} satisfies Meta<typeof Hero>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The page's first screen: the headline, the install command in the reader's package manager and a run's output, beside the plates demo at rest.
 */
export const Default: Story = {
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}
