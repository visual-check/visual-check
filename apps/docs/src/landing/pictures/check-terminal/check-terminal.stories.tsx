import type { Meta, StoryObj } from '@storybook/react-vite'
import { CodeBlock } from '@visual-check/design-system/code-block'
import { sampleRun } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { CheckTerminal, RunOutput } from './check-terminal'

const meta = {
  title: 'Landing/Pictures/CheckTerminal',
  component: CheckTerminal,
  parameters: { layout: 'padded' },
  args: { run: sampleRun },
} satisfies Meta<typeof CheckTerminal>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The check script in a terminal, in its end state: the command, a line for each story that changed, the failures'
 * block, the counts and the report's path.
 */
export const Default: Story = {}

/**
 * The run's output alone in a code block, as the hero shows it under the install command.
 */
export const Output: Story = {
  render: ({ run }) => (
    <CodeBlock title="Check every story" note="Example output">
      <RunOutput run={run} />
    </CodeBlock>
  ),
}
