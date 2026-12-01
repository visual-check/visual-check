import type { Meta, StoryObj } from '@storybook/react-vite'
import { firstRun } from '@/landing/data/first-run'
import { scenesSettled, showChapter, withDemoColumn } from '@/landing/pictures/picture-stage/scene-story.fixture'
import firstRunScene from '@/landing/scenes/first-run-terminal/first-run-scene'
import { firstRunChapters } from '@/landing/scenes/first-run-terminal/first-run-steps'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { FirstRunTerminal } from './first-run-terminal'

const stage = 'first-run-scene'

/**
 * The first-run scene's stage, holding the terminal session as the server renders it, 16 lines tall and 10 on phones.
 */
function FirstRunStage() {
  return (
    <SceneStage id={stage} label="A terminal sets visual-check up, saves the baselines, then checks the stories.">
      <FirstRunTerminal rows={16} phoneRows={10} {...firstRun()} />
    </SceneStage>
  )
}

const meta = {
  title: 'Landing/Scenes/FirstRunTerminal',
  component: FirstRunStage,
  parameters: { layout: 'padded' },
  decorators: [withDemoColumn],
} satisfies Meta<typeof FirstRunStage>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The stage at rest in its end state, as the server renders it, with its controls. Motion is off, so the scene never
 * plays on its own, and the controls outline the last chapter, the one the stage shows. The play function waits
 * until the controls have attached.
 */
export const EndState: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-3">
      <SceneControls scene="first-run" stage={stage} chapters={firstRunChapters} />
      <FirstRunStage />
    </div>
  ),
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}

/**
 * The end of the first chapter, shown without motion: init has asked its questions, run its setup steps and said what
 * to do next, and the terminal shows the chapter from its first line.
 */
export const Init: Story = {
  play: ({ canvasElement }) => showChapter(canvasElement, firstRunScene, 0),
}
