import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonChange } from '@/landing/data/button-change'
import { sampleRun } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { scenesSettled, withDemoColumn } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { AgentChat } from './agent-chat'

const stage = 'agent-scene'

/**
 * The agent scene's stage, holding the chat as the server renders it.
 */
function AgentStage() {
  return (
    <SceneStage id={stage} label="A coding agent runs visual-check through its skill and reports two changed stories.">
      <AgentChat
        run={sampleRun}
        storybook={{ name: 'design-system', url: 'http://127.0.0.1:6007' }}
        change={buttonChange}
      />
    </SceneStage>
  )
}

const meta = {
  title: 'Landing/Scenes/AgentChat',
  component: AgentStage,
  parameters: { layout: 'padded' },
  decorators: [withDemoColumn],
} satisfies Meta<typeof AgentStage>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The stage at rest in its end state, as the server renders it, with its controls. Motion is off, so the scene never
 * plays on its own. It has one chapter, so its end is the only step to show. The play function waits until the
 * controls have attached.
 */
export const EndState: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-3">
      <AgentStage />
      <SceneControls scene="agent" stage={stage} />
    </div>
  ),
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}
