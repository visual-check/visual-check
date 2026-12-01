import type { Meta, StoryObj } from '@storybook/react-vite'
import { scenesSettled } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { Results } from './results'

const meta = {
  title: 'Landing/Sections/Results',
  component: Results,
} satisfies Meta<typeof Results>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The places visual-check reports a change, a tab each, with the terminal's tab selected and its demo at rest.
 */
export const Default: Story = {
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}
