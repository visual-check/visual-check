import type { Meta, StoryObj } from '@storybook/react-vite'
import { scenesSettled, showChapter, withDemoColumn } from '@/landing/pictures/picture-stage/scene-story.fixture'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import storybookScene from '@/landing/scenes/storybook-addon/storybook-scene'
import { StorybookAddon } from './storybook-addon'

const stage = 'storybook-scene'

/**
 * The Storybook scene's stage, holding Storybook and the addon's panel as the server renders them.
 */
function StorybookStage() {
  return (
    <SceneStage
      id={stage}
      label="The Storybook addon finds a visual diff in each of a story's two modes, then writes their baselines."
    >
      <StorybookAddon />
    </SceneStage>
  )
}

const meta = {
  title: 'Landing/Scenes/StorybookAddon',
  component: StorybookStage,
  parameters: { layout: 'padded' },
  decorators: [withDemoColumn],
} satisfies Meta<typeof StorybookStage>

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
      <StorybookStage />
      <SceneControls scene="storybook" stage={stage} chapters={['Check', 'Slider', 'Update']} />
    </div>
  ),
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}

/**
 * The end of the first chapter, shown without motion: the check has captured each mode and found the visual diffs.
 */
export const Check: Story = {
  play: ({ canvasElement }) => showChapter(canvasElement, storybookScene, 0),
}
