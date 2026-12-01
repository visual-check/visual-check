import type { Meta, StoryObj } from '@storybook/react-vite'
import { scenesSettled } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { Agent } from './agent'

const meta = {
  title: 'Landing/Sections/Agent',
  component: Agent,
} satisfies Meta<typeof Agent>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The coding agent: what the skill tells your agent, beside the chat demo at rest.
 */
export const Default: Story = {
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}
