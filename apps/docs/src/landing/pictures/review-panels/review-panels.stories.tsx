import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonChange } from '@/landing/data/button-change'
import { sampleRun } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { CodeReviewPanel, VisualCheckPanel } from './review-panels'

const meta = {
  title: 'Landing/Pictures/ReviewPanels',
  component: CodeReviewPanel,
  parameters: { layout: 'padded' },
  args: { file: buttonChange.file },
} satisfies Meta<typeof CodeReviewPanel>

export default meta

type Story = StoryObj<typeof meta>

/**
 * What code review shows: the one-line diff to the default Button's padding that a reviewer approved.
 */
export const CodeReview: Story = {}

/**
 * What visual-check shows for the same change: two of the stories it moved, each its visual diff, and the others in a
 * line.
 */
export const VisualCheck: Story = {
  render: () => (
    <VisualCheckPanel
      button={buttonChange.button}
      variants={buttonChange.variants}
      passed={sampleRun.passed}
      changed={sampleRun.failures.length}
    />
  ),
}
