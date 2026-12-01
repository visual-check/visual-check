import type { Meta, StoryObj } from '@storybook/react-vite'
import { sampleRun } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { scenesSettled, showChapter, withDemoColumn } from '@/landing/pictures/picture-stage/scene-story.fixture'
import pullRequestScene from '@/landing/scenes/pull-request-page/pull-request-scene'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { PullRequestPage } from './pull-request-page'

const stage = 'pull-request-scene'

/**
 * The pull request scene's stage, holding the pull request's checks as the server renders them.
 */
function PullRequestStage() {
  return (
    <SceneStage
      id={stage}
      label="A pull request's check of our two Storybooks fails, and its step summary lists the snapshots that changed."
    >
      <PullRequestPage run={sampleRun} />
    </SceneStage>
  )
}

const meta = {
  title: 'Landing/Scenes/PullRequestPage',
  component: PullRequestStage,
  parameters: { layout: 'padded' },
  decorators: [withDemoColumn],
} satisfies Meta<typeof PullRequestStage>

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
      <PullRequestStage />
      <SceneControls scene="pull-request" stage={stage} chapters={['Checks', 'Step summary']} />
    </div>
  ),
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}

/**
 * The end of the first chapter, shown without motion: the checks have run and the Storybooks' check has failed,
 * before its step summary opens.
 */
export const Checks: Story = {
  play: ({ canvasElement }) => showChapter(canvasElement, pullRequestScene, 0),
}
