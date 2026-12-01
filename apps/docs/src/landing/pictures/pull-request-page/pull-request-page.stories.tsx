import type { Meta, StoryObj } from '@storybook/react-vite'
import { sampleRun } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { PullRequestPage } from './pull-request-page'

const meta = {
  title: 'Landing/Pictures/PullRequestPage',
  component: PullRequestPage,
  parameters: { layout: 'padded' },
  args: { run: sampleRun },
} satisfies Meta<typeof PullRequestPage>

export default meta

type Story = StoryObj<typeof meta>

/**
 * A pull request's checks in their end state: the check of our two Storybooks failed, and its step summary lists the
 * snapshots that changed.
 */
export const Default: Story = {}
