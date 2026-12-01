import { cn } from '@visual-check/design-system/class-names'
import { CodeBlock, CommandBlock, InlineCode, Tone } from '@visual-check/design-system/code-block'
import { PlayIcon } from '@visual-check/design-system/icons'
import { type PackageManager, packageManagers } from '@visual-check/design-system/package-manager'
import type { ReactNode } from 'react'
import { firstRun } from '@/landing/data/first-run'
import { FirstRunTerminal } from '@/landing/pictures/first-run-terminal/first-run-terminal'
import { type FirstRunChapter, firstRunChapters } from '@/landing/scenes/first-run-terminal/first-run-steps'
import { chapterButtonLook, SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { Band } from '@/landing/sections/band/band'

const sectionId = 'how-it-works'
const stageId = `${sectionId}-stage`

/**
 * How many lines the terminal shows: prototype F's terminal is 380 pixels tall.
 */
const terminalRows = 16

/**
 * How many it shows on phones, where the stage follows the steps and its start state, a prompt over empty lines, would
 * otherwise leave a screen of empty terminal.
 */
const phoneTerminalRows = 10

/**
 * Inline code on the section's `surface` ground, raised off it as in prototype F. A path never breaks at its hyphens.
 */
function Code({
  children,
}: {
  /**
   * The code.
   */
  children: ReactNode
}) {
  return <InlineCode className="whitespace-nowrap bg-raised">{children}</InlineCode>
}

/**
 * One of the steps: its heading, its command or code, and what it does.
 */
interface Step {
  /**
   * The step's heading.
   */
  heading: string
  /**
   * What the step does and when you do it.
   */
  text: ReactNode
  /**
   * The command the step runs, which is also the terminal scene's chapter that shows it. Running it in CI has none.
   */
  chapter?: FirstRunChapter
}

/**
 * The three commands, in the order you first run them, then CI. What each says is checked against the CLI: init
 * writes its files and scripts, then installs; `update` and `test` cover the stories the changes can affect, except
 * in CI; `update` writes the baselines that are missing or that differ.
 */
const steps: Step[] = [
  {
    heading: 'Set it up once',
    chapter: 'init',
    text: (
      <>
        The init command finds the Storybooks in your repo and asks a few questions. Then it writes{' '}
        <Code>visual-check.config.ts</Code> and a few other files, adds the <Code>visual:update</Code> and{' '}
        <Code>visual:check</Code> scripts to <Code>package.json</Code> and installs{' '}
        <span className="whitespace-nowrap">visual-check</span>. To add a Storybook later, list it in{' '}
        <Code>visual-check.config.ts</Code>.
      </>
    ),
  },
  {
    heading: 'Save the baselines',
    chapter: 'update',
    text: (
      <>
        With Storybook running, the first run snapshots every story and saves each snapshot as a baseline, a PNG file in
        your Storybook’s <Code>.visual-check/baselines/</Code> folder. Commit the baselines with your code. When you
        change a story on purpose, run it again to save new baselines for the stories that changed, and commit those
        too.
      </>
    ),
  },
  {
    heading: 'Check every change',
    chapter: 'check',
    text: (
      <>
        With Storybook running, this compares your UI with its baselines. On your machine it checks only the affected
        stories by default: it finds the files your branch changed from <Code>main</Code>, follows the imports back from
        each one and snapshots just the stories that use them. So a change to one component checks that component and
        every screen built with it. When it can’t work out what a change affects, it checks every story. If a snapshot
        changed, you get its story, how many pixels changed and a visual diff image, and the command fails.
      </>
    ),
  },
  {
    heading: 'Run it in CI',
    text: 'Add this workflow and every pull request gets checked. It builds and serves your Storybook, then checks every story. The run fails when your UI changed, and its report shows where.',
  },
]

/**
 * A line of the workflow: its indent, a key and the value after it.
 */
type WorkflowLine = readonly [indent: string, key: string, value: string]

/**
 * How the workflow installs and builds with each package manager, then serves the build on the port in the config's
 * URL, from each setup action's docs: the Action doesn't build or serve Storybook, and it needs Node 22 for the CLI.
 * Yarn means Yarn 2 or later, through Corepack, as the site's other Yarn commands do.
 */
const setupSteps: Record<PackageManager, readonly WorkflowLine[]> = {
  npm: [
    ['      - ', 'uses', 'actions/setup-node@v7'],
    ['        ', 'with', '{ node-version: 22, cache: npm }'],
    ['      - ', 'run', 'npm ci'],
    ['      - ', 'run', 'npx storybook build'],
    ['      - ', 'run', 'npx http-server storybook-static -p 6006 -a 127.0.0.1 --silent &'],
    ['      - ', 'run', 'npx wait-on tcp:127.0.0.1:6006'],
  ],
  pnpm: [
    ['      - ', 'uses', 'pnpm/action-setup@v6'],
    ['      - ', 'uses', 'actions/setup-node@v7'],
    ['        ', 'with', '{ node-version: 22, cache: pnpm }'],
    ['      - ', 'run', 'pnpm install --frozen-lockfile'],
    ['      - ', 'run', 'pnpm exec storybook build'],
    ['      - ', 'run', 'pnpm dlx http-server storybook-static -p 6006 -a 127.0.0.1 --silent &'],
    ['      - ', 'run', 'pnpm dlx wait-on tcp:127.0.0.1:6006'],
  ],
  yarn: [
    ['      - ', 'uses', 'actions/setup-node@v7'],
    ['        ', 'with', '{ node-version: 22 }'],
    ['      - ', 'run', 'corepack enable'],
    ['      - ', 'run', 'yarn install --immutable'],
    ['      - ', 'run', 'yarn exec storybook build'],
    ['      - ', 'run', 'yarn dlx http-server storybook-static -p 6006 -a 127.0.0.1 --silent &'],
    ['      - ', 'run', 'yarn dlx wait-on tcp:127.0.0.1:6006'],
  ],
  bun: [
    ['      - ', 'uses', 'oven-sh/setup-bun@v2'],
    ['      - ', 'uses', 'actions/setup-node@v7'],
    ['        ', 'with', '{ node-version: 22 }'],
    ['      - ', 'run', 'bun install --frozen-lockfile'],
    ['      - ', 'run', 'bunx storybook build'],
    ['      - ', 'run', 'bunx http-server storybook-static -p 6006 -a 127.0.0.1 --silent &'],
    ['      - ', 'run', 'bunx wait-on tcp:127.0.0.1:6006'],
  ],
}

/**
 * The Action, the workflow's last step.
 */
const action = 'visual-check/action@v1'

/**
 * The GitHub Actions workflow in a package manager's form: the trigger, the job, the checkout, its setup steps, then
 * the Action.
 */
function workflowOf(packageManager: PackageManager): readonly WorkflowLine[] {
  return [
    ['', 'on', 'pull_request'],
    ['', 'jobs', ''],
    ['  ', 'visual', ''],
    ['    ', 'runs-on', 'ubuntu-24.04'],
    ['    ', 'steps', ''],
    ['      - ', 'uses', 'actions/checkout@v7'],
    ...setupSteps[packageManager],
    ['      - ', 'uses', action],
  ]
}

/**
 * A workflow line as text.
 */
function textOf([indent, key, value]: WorkflowLine): string {
  return `${indent}${key}:${value === '' ? '' : ` ${value}`}`
}

/**
 * The workflow file in every package manager's form, of which design-system.css shows the reader's, and the copy button
 * copies it. Keys are in the keyword tone and the Action in the string tone, as in prototype F.
 */
function WorkflowBlock() {
  return (
    <CodeBlock
      title=".github/workflows/visual.yml"
      copyText={
        Object.fromEntries(
          packageManagers.map((packageManager) => [packageManager, workflowOf(packageManager).map(textOf).join('\n')]),
        ) as Record<PackageManager, string>
      }
      copyLabel="Copy the workflow"
    >
      {packageManagers.map((packageManager) => (
        <span key={packageManager} data-pm-variant={packageManager} className="block">
          {workflowOf(packageManager).map(([indent, key, value]) => (
            <span key={`${indent}${key}${value}`} className="block">
              {indent}
              <Tone tone="keyword">{key}</Tone>:{value === '' ? null : ' '}
              {value === action ? <Tone tone="string">{value}</Tone> : value}
            </span>
          ))}
        </span>
      ))}
    </CodeBlock>
  )
}

/**
 * A step's button that plays its chapter in the terminal, in the scene controls' chapter look. The controls wire it
 * up, show it once they run, and mark it `aria-current` while its chapter plays (`data-scene-chapter`). Only from
 * `lg`, where the terminal sticks beside the steps: on phones it follows them, and its own chapter buttons play each
 * command.
 */
function PlayStep({
  chapter,
}: {
  /**
   * The step's chapter.
   */
  chapter: FirstRunChapter
}) {
  return (
    <button
      type="button"
      data-scene-chapter={firstRunChapters.indexOf(chapter)}
      aria-controls={stageId}
      aria-label={`Play ${chapter} in the terminal`}
      className={cn(chapterButtonLook, 'hidden gap-2 lg:inline-flex')}
    >
      <PlayIcon />
      Play
    </button>
  )
}

/**
 * One step, prototype F's command: a rule over it, the heading with the button that plays its chapter, its command in
 * the reader's package manager or the workflow, then what it does.
 */
function StepItem({
  step,
}: {
  /**
   * The step.
   */
  step: Step
}) {
  return (
    <li className="relative grid gap-4 pt-6 before:absolute before:inset-x-0 before:top-0 before:h-underline-strong before:bg-text-primary">
      <div className="flex min-h-control-sm flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="type-h3">{step.heading}</h3>
        {step.chapter === undefined ? null : <PlayStep chapter={step.chapter} />}
      </div>
      {step.chapter === undefined ? <WorkflowBlock /> : <CommandBlock action={step.chapter} title="terminal" />}
      <p className="max-w-measure-narrow text-pretty type-body">{step.text}</p>
    </li>
  )
}

/**
 * How it works, prototype F's commands section: what you run once, the two commands you use after it and the CI job,
 * as steps beside a terminal that plays the three commands, a chapter each, with its controls over it from `lg`.
 * @public
 */
export function HowItWorks() {
  return (
    <Band
      id={sectionId}
      tone="surface"
      title="How it works"
      intro={
        <p className="max-w-measure text-pretty type-body-lg">
          You set <span className="whitespace-nowrap">visual-check</span> up once, with <Code>init</Code>. After that,
          one command saves how your UI looks as baselines, and another compares your changes with them.
        </p>
      }
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-x-16">
        {/* Safari drops a list's semantics with `list-style: none`, so the role puts them back. */}
        {/* biome-ignore lint/a11y/noRedundantRoles: Safari needs it on a list without markers. */}
        <ol role="list" className="grid min-w-0 grid-cols-1 gap-8">
          {steps.map((step) => (
            <StepItem key={step.heading} step={step} />
          ))}
        </ol>
        {/* From `lg` the terminal sticks under the header bar beside the steps, its controls over it, so they stay in
            view however short the window. Below `lg` it follows the steps, its controls under it as in every section. */}
        <div className="grid min-w-0 grid-cols-1 gap-3 lg:sticky lg:top-below-header lg:self-start">
          <SceneControls
            scene="first-run"
            stage={stageId}
            chapters={firstRunChapters}
            className="order-last lg:order-none"
          />
          <SceneStage
            id={stageId}
            label="A terminal sets visual-check up with init, saves the baselines with the update script, then checks the stories."
          >
            <FirstRunTerminal rows={terminalRows} phoneRows={phoneTerminalRows} {...firstRun()} />
          </SceneStage>
        </div>
      </div>
    </Band>
  )
}
