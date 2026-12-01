import type { Meta, StoryObj } from '@storybook/react-vite'
import { sampleRun } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { scenesSettled, withDemoColumn } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { CheckTerminal } from './check-terminal'

const stage = 'terminal-scene'

/**
 * The terminal scene's stage, holding the check script's output as the server renders it.
 */
function TerminalStage() {
  return (
    <SceneStage id={stage} label="The check script in a terminal lists the two stories that changed.">
      <CheckTerminal run={sampleRun} />
    </SceneStage>
  )
}

const meta = {
  title: 'Landing/Scenes/CheckTerminal',
  component: TerminalStage,
  parameters: { layout: 'padded' },
  decorators: [withDemoColumn],
} satisfies Meta<typeof TerminalStage>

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
      <TerminalStage />
      <SceneControls scene="terminal" stage={stage} />
    </div>
  ),
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}
