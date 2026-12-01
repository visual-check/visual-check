import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonChange } from '@/landing/data/button-change'
import { scenesSettled, showChapter, withDemoColumn } from '@/landing/pictures/picture-stage/scene-story.fixture'
import heroScene from '@/landing/scenes/button-plates/hero-scene'
import { heroChapters } from '@/landing/scenes/button-plates/hero-steps'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { ButtonPlates } from './button-plates'

const stage = 'hero-scene'

/**
 * The hero scene's stage, holding the plates as the server renders them.
 */
function HeroStage() {
  return (
    <SceneStage id={stage} label="The Button story's baseline, in cyan, and its snapshot, in magenta.">
      <ButtonPlates {...buttonChange.button} />
    </SceneStage>
  )
}

const meta = {
  title: 'Landing/Scenes/ButtonPlates',
  component: HeroStage,
  parameters: { layout: 'padded' },
  decorators: [withDemoColumn],
} satisfies Meta<typeof HeroStage>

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
      <HeroStage />
      <SceneControls scene="hero" stage={stage} chapters={heroChapters} />
    </div>
  ),
  play: ({ canvasElement }) => scenesSettled(canvasElement),
}

/**
 * The end of the first chapter, shown without motion: the snapshot printed over the baseline, before the change.
 */
export const Snapshot: Story = {
  play: ({ canvasElement }) => showChapter(canvasElement, heroScene, 0),
}
