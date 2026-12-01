import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonChange } from '@/landing/data/button-change'
import { sampleRun } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { AgentChat } from './agent-chat'

const meta = {
  title: 'Landing/Pictures/AgentChat',
  component: AgentChat,
  parameters: { layout: 'padded' },
  args: {
    run: sampleRun,
    storybook: { name: 'design-system', url: 'http://127.0.0.1:6007' },
    change: buttonChange,
  },
} satisfies Meta<typeof AgentChat>

export default meta

type Story = StoryObj<typeof meta>

/**
 * A coding agent's chat in its end state: the agent changes the Button's padding, runs visual-check through its skill
 * and reports the two stories that changed.
 */
export const Default: Story = {}
