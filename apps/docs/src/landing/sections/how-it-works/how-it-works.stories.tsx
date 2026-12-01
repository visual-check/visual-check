import type { Meta, StoryObj } from '@storybook/react-vite'
import { scenesSettled } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { HowItWorks } from './how-it-works'

const meta = {
  title: 'Landing/Sections/How it works',
  component: HowItWorks,
} satisfies Meta<typeof HowItWorks>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The commands you run once and after that, as steps beside the first-run terminal at rest.
 */
export const Default: Story = {
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}
