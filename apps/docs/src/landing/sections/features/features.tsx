import { CodeBlock, InlineCode, Tone } from '@visual-check/design-system/code-block'
import { MarginNote } from '@visual-check/design-system/print-marks'
import { textLink } from '@visual-check/design-system/text-link'
import type { ReactNode } from 'react'
import { ciRun } from '@/landing/data/ci-run'
import { macRun } from '@/landing/data/mac-run'
import { ButtonPlatesInRegister } from '@/landing/pictures/button-plates/button-plates'
import { Band } from '@/landing/sections/band/band'

/**
 * A run's result in words, such as "108 passed in 13.0s": its time with one decimal, as visual-check prints it.
 */
export function resultOf(passed: number, seconds: number): string {
  return `${passed} passed in ${seconds.toFixed(1)}s`
}

/**
 * The three computers that checked the same stories against the same baselines, and what each run printed.
 */
const computers = [
  { name: 'A Mac (Apple M4 Pro), in Docker', result: resultOf(macRun.passed, macRun.amd64) },
  { name: 'Linux, GitHub-hosted runner', result: resultOf(ciRun.linux.passed, ciRun.linux.seconds) },
  {
    name: 'Windows, GitHub-hosted runner with Docker Desktop',
    result: resultOf(ciRun.windows.passed, ciRun.windows.seconds),
  },
]

/**
 * The passed status's glyph before each result: DESIGN.md gives a status a glyph as well as its word.
 */
const passedGlyph = '✓ ' // taste-skill-ignore: a status glyph, which DESIGN.md asks for beside the word.

/**
 * The stories that matched their baselines on all three computers: the smallest of their counts. Each run passed every
 * story, which features.test.tsx holds them to.
 */
const matched = Math.min(macRun.passed, ciRun.linux.passed, ciRun.windows.passed)

/**
 * Prototype F's in-register figure: the Button story printed in register, a margin note that all the stories matched,
 * each computer's result, and a caption that links the CI run. A result is a status, so it has the passed glyph as
 * well as the word. On phones a result that doesn't fit wraps under its computer, as in F; beside the heading, from
 * `lg`, the computer's name wraps instead, so the results stay in a column.
 */
function SameSnapshotsFigure() {
  return (
    <figure className="grid min-w-0 grid-cols-1 gap-4 rounded-lg border border-subtle bg-raised p-6">
      <ButtonPlatesInRegister />
      <MarginNote figure={`${matched} of ${ciRun.stories}`}>
        stories matched their baselines on all three computers
      </MarginNote>
      {/* Safari drops a list's semantics with `list-style: none`, so the role puts them back. */}
      {/* biome-ignore lint/a11y/noRedundantRoles: Safari needs it on a list without markers. */}
      <ul role="list" className="grid">
        {computers.map((computer) => (
          <li
            key={computer.name}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-subtle py-3 type-body not-first:border-t lg:flex-nowrap"
          >
            {/* The spaces keep the words apart in the text; the flex row doesn't lay them out. */}
            <span className="min-w-0">{computer.name}</span>{' '}
            <span className="shrink-0 whitespace-nowrap text-info type-code">
              <span aria-hidden="true">{passedGlyph}</span>
              {computer.result}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="text-muted type-small">
        Each computer checked the same {ciRun.stories} stories against baselines written in Linux CI. The Mac’s time is
        the median of {macRun.runs} runs with {macRun.workers} workers; each CI job ran once with {ciRun.workers}.{' '}
        <a href={ciRun.url} className={textLink}>
          See the CI run
        </a>
        .
      </figcaption>
    </figure>
  )
}

/**
 * A number in the margin and the short sentence under it, which goes on from the number.
 */
interface Note {
  /**
   * The number, such as `3.30/s`.
   */
  figure: string
  /**
   * What the number measured, in one short sentence and without the method, which the code's comments cite.
   */
  text: string
}

/**
 * One block of the features: its heading and text, the margin notes beside it, and an example under the text.
 */
interface Feature {
  /**
   * The block's heading.
   */
  heading: string
  /**
   * The paragraph under the heading.
   */
  text: ReactNode
  /**
   * The numbers in the margin, each with a short sentence that says what it measured.
   */
  notes: readonly Note[]
  /**
   * An example under the text, such as a story's options.
   */
  example?: ReactNode
}

/**
 * Code inside a sentence, such as a flag, which never breaks across lines.
 */
function Code({
  children,
}: {
  /**
   * The code, such as `--affected`.
   */
  children: ReactNode
}) {
  return <InlineCode className="whitespace-nowrap">{children}</InlineCode>
}

/**
 * Prototype F's story with masks, modes and a `wait` hook, written with the `visualCheck(...)` helper.
 */
function StoryExample() {
  return (
    <CodeBlock title="card.stories.tsx">
      <Tone tone="keyword">export const</Tone>
      {' Default: StoryObj<'}
      <Tone tone="keyword">typeof</Tone>
      {' meta> = {\n  parameters: {\n    ...visualCheck({\n      modes: ['}
      <Tone tone="string">'dark'</Tone>
      {', '}
      <Tone tone="string">'mobile'</Tone>
      {'],\n      masks: {\n        clock: { selector: '}
      <Tone tone="string">'[data-clock]'</Tone>
      {' },\n        cdn: { host: '}
      <Tone tone="string">'images.example.com'</Tone>
      {' },\n      },\n      wait: '}
      <Tone tone="keyword">async</Tone>
      {' ({ canvas }) => {\n        '}
      <Tone tone="keyword">await</Tone>
      {' canvas.findByText('}
      <Tone tone="string">'Late content'</Tone>
      {')\n      },\n    }),\n  },\n}'}
    </CodeBlock>
  )
}

/**
 * The four blocks under the figure, in prototype F's order. The captions leave the method out; it is here, from the
 * research issues of visual-check/visual-check behind the PRD:
 * - 3.30/s: #28, 300 HeroUI stories, 2 workers on 2-vCPU GitHub runners. visual-check's path, Node on the runner and
 *   the browser in its container, against Playwright's fastest, `launch` with Node in the container, at 2.96: about 11%.
 *   Playwright's `run-server`, the path with Node on the runner, made 2.71.
 * - 80 ms: #21 and ADR 0002, the median over 300 snapshots of one Storybook 10 build.
 * - 1 retry: the `retries` default (PRD 06). Only a visual diff, a `play` that threw or a timeout is retried, never
 *   another broken story or a missing snapshot.
 * - 89–100%: #23, 606 HeroUI stories at `color: 0.01` with a 19-pixel budget, one under the default's 20, so the
 *   caption says "in our tests" rather than claiming the default.
 * - 259 of 260: #43, at the default tolerance: the smallest visible icon, 8 pixels wide or more, hidden in each story.
 * - 98–99%: #19, repeat snapshots of unchanged stories on a GitHub runner and on a Mac.
 * - The tolerance's sentence: #23 (arm64's differences, a median of 84 pixels at 1 of 255 on anti-aliased edges) and
 *   #43 (2 pixels of noise between runs on the default platform).
 * - The five Storybooks: the dnd-kit job of the CI run (`ciRun`).
 * - The frameworks: React, Vue, Angular and plain HTML in this repo's test Storybooks on 9.1, 10 and 11, and Svelte and
 *   Solid in dnd-kit's test app.
 */
const features: readonly Feature[] = [
  {
    heading: 'Fast on every pull request',
    text: (
      <>
        On your machine it snapshots only the stories your changes can affect. In CI it checks every story, and{' '}
        <Code>--shard</Code> splits a large Storybook across several jobs. Checking the {ciRun.stories} stories of our
        test Storybook takes {ciRun.linux.seconds} seconds on a GitHub-hosted runner.
      </>
    ),
    notes: [
      {
        figure: '3.30/s',
        text: 'snapshots on a 2-CPU GitHub runner, against 2.96 with Playwright, in our tests on 300 real stories.',
      },
      {
        figure: '80 ms',
        text: 'until a story is ready in our tests on 300 stories, against 170 ms the usual way, because Storybook’s test path skips a fixed 100 ms wait.',
      },
    ],
  },
  {
    heading: 'Built for real interfaces',
    text: 'It waits for fonts and images before each snapshot, captures animations at their last frame and looping ones at their first, and lets you mask parts that change on their own, such as a clock.',
    notes: [
      {
        figure: '1 retry',
        text: 'for a snapshot that changed. One that changes only sometimes is reported as flaky instead of failing the run.',
      },
    ],
    example: <StoryExample />,
  },
  {
    heading: 'A tolerance that still catches small changes',
    text: (
      <>
        By default a snapshot passes when no more than 20 of its pixels changed colour by more than 1% (
        <Code>{'{ color: 0.01, pixels: 20 }'}</Code>). That absorbs the few pixels of noise between runs and the slight
        differences between an Apple silicon Mac and a Linux runner.
      </>
    ),
    notes: [
      {
        figure: '89–100%',
        text: 'of small deliberate changes were caught in our tests on 606 real stories, such as a 1-pixel shift or a background made a shade lighter or darker.',
      },
      {
        figure: '259 of 260',
        text: 'stories were caught when we removed their smallest icon. Without counting anti-aliased pixels, 118 would have been.',
      },
      {
        figure: '98–99%',
        text: 'of unchanged snapshots are byte-identical to their baseline, so they pass without decoding any image, in our tests on a GitHub runner and a Mac.',
      },
    ],
  },
  {
    heading: 'Works with what you have',
    text: 'Storybook 9.1, 10 and 11, with React, Vue, Angular, Svelte, Solid or plain HTML, and npm, pnpm, Yarn or Bun.',
    notes: [
      {
        figure: `${ciRun.dndKit.seconds.toFixed(1)}s`,
        text: `to check the five Storybooks in dnd-kit’s repo, ${ciRun.dndKit.passed} stories, in one CI run on a Linux runner.`,
      },
    ],
  },
]

/**
 * One block, prototype F's `.a-spec__row`: the heading, text and example in two thirds of the row from `lg`, and the
 * margin notes in the third before them. On phones the notes follow the text, as in F; they follow it in the HTML at
 * every width, so the heading comes first.
 */
function FeatureBlock({
  feature,
}: {
  /**
   * The block.
   */
  feature: Feature
}) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-16">
      <div className="grid min-w-0 grid-cols-1 content-start gap-4 lg:flex-8">
        <h3 className="type-h3">{feature.heading}</h3>
        <p className="max-w-measure text-pretty type-body-lg">{feature.text}</p>
        {feature.example}
      </div>
      <div className="grid min-w-0 grid-cols-1 content-start gap-6 lg:order-first lg:flex-4">
        {feature.notes.map((note) => (
          <MarginNote key={note.figure} figure={note.figure}>
            {note.text}
          </MarginNote>
        ))}
      </div>
    </div>
  )
}

/**
 * The features, prototype F's: the same snapshots on every computer beside the plates printed in register and each
 * computer's result, then four blocks of what makes visual-check fast and reliable, each number in the margin with the
 * sentence that says what it measured.
 * @public
 */
export function Features() {
  return (
    <Band
      marks
      id="features"
      tone="page"
      title="The same snapshots on every computer"
      intro={
        <p className="max-w-measure text-pretty type-body-lg">
          Visual tests usually break when the same UI is rendered on a different computer, because fonts and
          anti-aliasing come out slightly differently. <span className="whitespace-nowrap">visual-check</span> runs its
          browser inside its own Docker image, pinned to an exact version, so a baseline saved on a Mac passes in Linux
          CI and on Windows.
        </p>
      }
      beside={<SameSnapshotsFigure />}
    >
      <div className="grid grid-cols-1 gap-12">
        {features.map((feature) => (
          <FeatureBlock key={feature.heading} feature={feature} />
        ))}
      </div>
    </Band>
  )
}
