import type { ReactNode } from 'react'
import { Button } from '@/design-system/button'
import { InlineCode } from '@/design-system/code-block'
import { BadgeRow, StatusBadge } from '@/design-system/status-badge'
import { CheckTerminal } from '@/landing/pictures/check-terminal'
import { PullRequestPage } from '@/landing/pictures/pull-request-page'
import { StorybookAddon } from '@/landing/pictures/storybook-addon'
import { SceneControls } from '@/landing/scenes/scene-controls'
import type { SceneName } from '@/landing/scenes/scene-loaders'
import { SceneStage } from '@/landing/scenes/scene-stage'
import { Band } from './band'
import { exampleRun } from './example-run'
import { TabsIsland } from './tabs-island'

const sectionId = 'results'

/**
 * One place the reader sees visual-check's results: its tab, the text beside its demo, and the demo.
 */
interface Demo {
  /**
   * The demo's name in ids, such as `terminal`.
   */
  key: string
  /**
   * The tab's name.
   */
  name: string
  /**
   * The line under the tab's name.
   */
  detail: string
  /**
   * The heading beside the demo.
   */
  heading: string
  /**
   * The paragraph under the heading.
   */
  text: ReactNode
  /**
   * The demo's picture, in its end state.
   */
  picture: ReactNode
  /**
   * What the demo shows, in a sentence: its stage's accessible name.
   */
  label: string
  /**
   * The demo's scene.
   */
  scene: SceneName
  /**
   * Its chapters' names: none for a demo in one chapter.
   */
  chapters: readonly string[]
  /**
   * More beside the text, such as the run's status badges.
   */
  aside?: ReactNode
}

/**
 * A demo's ids: its tab's, its panel's, which a "Next" link points at, and its stage's.
 */
function ids(key: string) {
  const panel = `${sectionId}-${key}`

  return { tab: `${panel}-tab`, panel, heading: `${panel}-heading`, stage: `${panel}-stage` }
}

/**
 * The three demos, in tab order, from prototype F with the owner's copy.
 */
function demos(): Demo[] {
  const run = exampleRun()

  return [
    {
      key: 'terminal',
      name: 'Terminal',
      detail: 'visual-check test',
      heading: 'In your terminal',
      text: 'It lists only the stories that changed, then exits with code 1 so CI fails.',
      aside: (
        <BadgeRow>
          <StatusBadge status="passed" count={run.passed} />
          <StatusBadge status="changed" count={run.failures.length} />
        </BadgeRow>
      ),
      picture: <CheckTerminal run={run} />,
      label: 'The check script in a terminal lists the two stories that differ from their baselines.',
      scene: 'terminal',
      chapters: [],
    },
    {
      key: 'storybook',
      name: 'Storybook',
      detail: 'The Visual check panel',
      heading: 'In Storybook',
      text: 'Press Check to compare the open story with its baselines in every mode, and Update when the change is intended. The addon works only with Storybook 10.',
      picture: <StorybookAddon />,
      label: 'The Storybook addon finds two visual diffs in a story, then writes their baselines.',
      scene: 'storybook',
      chapters: ['Check', 'Slider', 'Update'],
    },
    {
      key: 'pull-request',
      name: 'Pull request',
      detail: "The reusable workflow's checks",
      heading: 'In the pull request',
      text: (
        <>
          The reusable workflow in{' '}
          <span className="whitespace-nowrap">
            <InlineCode>visual-check/action</InlineCode>
          </span>{' '}
          checks the stories in shards that run side by side, and a failing shard's step summary links the report.
          Baselines change only when you update and commit them, so each change shows in the pull request's diff.
        </>
      ),
      picture: <PullRequestPage run={run} />,
      label: "A pull request's visual-check shard fails, and its step summary lists the two stories that differ.",
      scene: 'pull-request',
      chapters: ['Checks', 'Step summary'],
    },
  ]
}

/**
 * One demo's panel's props.
 */
interface DemoPanelProps {
  /**
   * The demo.
   */
  demo: Demo
  /**
   * Whether its tab is the one selected when the page loads.
   */
  selected: boolean
  /**
   * The next demo, which the panel's "Next" link selects. The last panel has none.
   */
  next?: Demo | undefined
}

/**
 * One demo's tab panel, prototype F's `.d-surface`: the heading and text beside the demo, its stage, and under it the
 * scene's controls and a link to the next demo's panel. Its heading names it. `data-tab-panel` lets site.css show it
 * when the tabs can't run (tabs-script.ts). From `lg` the text and the stage share the row 2 to 5, so the text has
 * room at 1024 pixels.
 */
function DemoPanel({ demo, selected, next }: DemoPanelProps) {
  const { panel, heading, stage } = ids(demo.key)

  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: the WAI-ARIA tabs pattern makes a tab panel focusable, so the keyboard reaches its content from the tab.
    <div role="tabpanel" id={panel} aria-labelledby={heading} tabIndex={0} hidden={!selected} data-tab-panel="">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-16">
        <div className="grid min-w-0 grid-cols-1 content-start gap-4 lg:flex-2">
          <h3 id={heading} className="type-h3">
            {demo.heading}
          </h3>
          <p className="max-w-measure-narrow text-pretty type-body">{demo.text}</p>
          {demo.aside}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-3 lg:flex-5">
          <SceneStage id={stage} label={demo.label}>
            {demo.picture}
          </SceneStage>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SceneControls scene={demo.scene} stage={stage} chapters={demo.chapters} />
            {next === undefined ? null : (
              <Button asChild arrow variant="ghost" size="sm" className="ml-auto">
                <a href={`#${ids(next.key).panel}`}>Next: {next.name}</a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * See the results where you work, prototype F's demo: a tab for each place visual-check reports a change (the
 * terminal, Storybook and the pull request), each with a demo scene that plays once when its tab is shown and its
 * stage is in view.
 * @public
 */
export function Results() {
  const all = demos()

  return (
    <Band
      id={sectionId}
      tone="page"
      title="See the results where you work"
      intro={
        <p className="max-w-measure text-pretty type-body-lg">
          These demos are rebuilt in HTML from the text visual-check really prints.
        </p>
      }
    >
      <TabsIsland
        label="Where you see visual-check"
        tabs={all.map((demo) => {
          const { tab, panel } = ids(demo.key)

          return { id: tab, panel, name: demo.name, detail: demo.detail }
        })}
        looks={{
          list: 'mb-6 grid scroll-mt-6 grid-cols-2 gap-2 md:grid-cols-3',
          tab: 'relative grid cursor-pointer content-start gap-1 overflow-hidden rounded-md px-3 py-button-pad-y text-left text-primary transition-fade after:absolute after:inset-x-0 after:bottom-0 after:h-underline-strong after:bg-text-primary after:opacity-0 hover-state:bg-raised aria-selected:bg-raised aria-selected:after:opacity-100 md:px-4 md:py-3',
          name: 'type-nav-link',
          detail: 'text-muted type-small',
        }}
      />
      <div className="grid grid-cols-1 gap-12">
        {all.map((demo, index) => (
          <DemoPanel key={demo.key} demo={demo} selected={index === 0} next={all[index + 1]} />
        ))}
      </div>
    </Band>
  )
}
