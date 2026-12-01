import { Button } from '@visual-check/design-system/button'
import { CodeBlock, CommandBlock, PackageManagerCommand } from '@visual-check/design-system/code-block'
import { PackageManagerTabs } from '@visual-check/design-system/package-manager-tabs'
import { textLink } from '@visual-check/design-system/text-link'
import { buttonChange } from '@/landing/data/button-change'
import { exampleRun } from '@/landing/data/example-run'
import { ownCiRun } from '@/landing/data/own-ci-run'
import { ButtonPlates, ButtonPlatesCaption } from '@/landing/pictures/button-plates/button-plates'
import { RunOutput } from '@/landing/pictures/check-terminal/check-terminal'
import { heroChapters } from '@/landing/scenes/button-plates/hero-steps'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { Band } from '@/landing/sections/band/band'

/**
 * The id of the hero's install command. The header bar slides down once it has scrolled past.
 * @public
 */
export const installCommandId = 'install'

const sceneStageId = 'hero-scene'

/**
 * A key to the plates' colours.
 */
const plateKey = [
  { name: 'Baseline', swatch: 'bg-brand-cyan' },
  { name: 'Snapshot', swatch: 'bg-brand-magenta' },
]

/**
 * The hero's demo, prototype F's proof: the key to the plates and the story's id, the plates as a scene that plays
 * once, its controls, and a caption that says what changed.
 */
function PlatesProof() {
  return (
    <figure className="grid overflow-hidden rounded-lg border border-subtle bg-raised">
      {/* The spaces keep the words apart in the text; the flex rows don't lay them out. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-muted type-label">
        <span className="inline-flex flex-wrap gap-x-4 gap-y-2">
          {plateKey.map((plate) => (
            <span key={plate.name} className="inline-flex items-center gap-2 text-primary">
              <span aria-hidden="true" className={`block size-colour-patch ${plate.swatch}`} />
              {plate.name}{' '}
            </span>
          ))}
        </span>
        <span>components-button--default, enlarged 3×</span>
      </div>
      <SceneStage
        id={sceneStageId}
        label="The Button story's baseline, in cyan, and its snapshot, in magenta, printed on top of each other."
      >
        <ButtonPlates {...buttonChange.button} />
      </SceneStage>
      <SceneControls scene="hero" stage={sceneStageId} chapters={heroChapters} className="px-4 py-3" />
      <figcaption className="max-w-measure px-4 pb-4 text-muted type-small">
        <ButtonPlatesCaption {...buttonChange.button} padding={buttonChange.padding} />
      </figcaption>
    </figure>
  )
}

/**
 * What a run of the check script printed when the Button change moved eight snapshots of the design system's
 * Storybook, from the CLI this site documents. It sits under the actions, after the install command, so the two
 * columns end about level.
 */
function ExampleOutput() {
  return (
    <CodeBlock title={<PackageManagerCommand action="check" />} note="Example output">
      <RunOutput run={exampleRun()} />
    </CodeBlock>
  )
}

/**
 * The first screen, prototype F's hero: the headline, what visual-check is, the install command in the reader's
 * package manager and a run's output, beside the plates demo.
 * @public
 */
export function Hero() {
  return (
    <Band
      hero
      marks
      id="hero"
      tone="page"
      title="Proof every UI change before it ships."
      lead="visual-check is free, open-source visual regression testing for Storybook."
    >
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-x-16">
        <div className="grid min-w-0 content-start gap-6 lg:flex-5">
          <p className="max-w-measure text-pretty type-body-lg">
            A one-line change to a shared component can change how dozens of screens in your app look, and code review
            shows only the code. visual-check snapshots your UI through its Storybook and shows you exactly what
            changed.
          </p>
          <div className="grid gap-3">
            <PackageManagerTabs />
            <CommandBlock
              register
              action="init"
              id={installCommandId}
              title="Run once to set up visual-check in your repo."
              typeStyle="command"
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button asChild arrow variant="accent" size="lg">
              <a href="/docs/getting-started">Get started</a>
            </Button>
            <a href={ownCiRun.url} className={textLink}>
              See a real CI run
            </a>
          </div>
          <ExampleOutput />
        </div>
        <div className="grid min-w-0 lg:flex-7">
          <PlatesProof />
        </div>
      </div>
    </Band>
  )
}
