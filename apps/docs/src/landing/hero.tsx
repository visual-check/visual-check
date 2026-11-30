import { Button } from '@/design-system/button'
import { CodeBlock, CommandBlock, PackageManagerCommand, Tone } from '@/design-system/code-block'
import { PackageManagerTabs } from '@/design-system/package-manager-tabs'
import { textLink } from '@/design-system/text-link'
import { ButtonPlates, ButtonPlatesCaption } from '@/landing/pictures/button-plates'
import { SceneControls } from '@/landing/scenes/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage'
import { Band } from './band'
import { ciRun } from './ci-run'
import { cliVersion } from './cli-version'

/**
 * The id of the hero's install command. The header bar slides down once it has scrolled past.
 * @public
 */
export const installCommandId = 'install'

const sceneStageId = 'hero-scene'

/**
 * The Button story's change in the demo: the pixels that changed, and how many its tolerance allows. The plates, their
 * caption and the example output all show it.
 */
const buttonChange = { changed: 312, allowed: 20 }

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
        <span>components-button--default, shown at 3×</span>
      </div>
      <SceneStage
        id={sceneStageId}
        label="The Button story's baseline, in cyan, and its snapshot, in magenta, printed on top of each other."
      >
        <ButtonPlates {...buttonChange} />
      </SceneStage>
      <SceneControls scene="hero" stage={sceneStageId} chapters={['print', 'change', 'count']} className="px-4 py-3" />
      <figcaption className="max-w-measure px-4 pb-4 text-muted type-small">
        <ButtonPlatesCaption {...buttonChange} />
      </figcaption>
    </figure>
  )
}

/**
 * What a run of the check script prints when two stories differ, under the plates, from the CLI this site documents.
 */
function ExampleOutput() {
  return (
    <CodeBlock title={<PackageManagerCommand action="check" />} note="Example output" className="mt-4">
      <Tone tone="comment">{`visual-check ${cliVersion()} · test · 108 snapshots · 4 workers\n`}</Tone>
      <Tone tone="keyword">✗</Tone>
      {' web  components-button--default  '}
      <Tone tone="keyword">{`differs: ${buttonChange.changed} differ, ${buttonChange.allowed} allowed`}</Tone>
      {'\n'}
      <Tone tone="keyword">✗</Tone>
      {' web  components-modal--default  mobile  '}
      <Tone tone="keyword">differs: 1904 differ, 80 allowed (20 at scale 2)</Tone>
      {'\n106 passed · '}
      <Tone tone="keyword">2 differs</Tone>
      {' · 11.4s\n'}
      <Tone tone="comment">Report: .visual-check/report/report.json</Tone>
    </CodeBlock>
  )
}

/**
 * The first screen, prototype F's hero: the headline, what visual-check is, the install command in the reader's
 * package manager, and the plates demo over a run's output.
 * @public
 */
export function Hero() {
  return (
    <Band
      hero
      marks
      id="hero"
      tone="page"
      title="Proof every story before it ships."
      lead="visual-check is a free, open-source library for visual regression testing of Storybook."
    >
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-x-16">
        <div className="grid min-w-0 content-start gap-6 lg:flex-5">
          <p className="max-w-measure text-pretty type-body-lg">
            A one-line change to a shared component can move dozens of stories, and code review shows only the code.
            visual-check snapshots every story and shows exactly what moved.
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
            <a href={ciRun.url} className={textLink}>
              See a real CI run
            </a>
          </div>
        </div>
        <div className="grid min-w-0 lg:flex-7">
          <PlatesProof />
          <ExampleOutput />
        </div>
      </div>
    </Band>
  )
}
