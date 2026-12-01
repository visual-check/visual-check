import { buttonChange } from '@/landing/data/button-change'
import { exampleRun } from '@/landing/data/example-run'
import { CodeReviewPanel, VisualCheckPanel } from '@/landing/pictures/review-panels/review-panels'
import { Band } from '@/landing/sections/band/band'

/**
 * What code review misses, and what other tools get wrong, in the reader's words.
 */
const points = [
  'A shared token or component is used all over your product. Change one line of it and every screen that uses it can look different, but the review shows only that line.',
  'Visual tests in other tools often fail in CI when nothing changed, because a laptop and a CI runner draw fonts slightly differently.',
]

/**
 * The points and visual-check's answer, prototype F's section head under the heading. Each point has a margin note's
 * leader line; `top-4` drops it to about the middle of the point's first `body-lg` line, where `note-leader-top` would
 * centre it on a `small` one.
 */
function ProblemIntro() {
  return (
    <>
      <ul className="grid max-w-measure gap-2">
        {points.map((point) => (
          <li
            key={point}
            className="relative pl-note-indent type-body-lg before:absolute before:top-4 before:left-0 before:w-note-leader before:border-t before:text-muted"
          >
            {point}
          </li>
        ))}
      </ul>
      <p className="mt-2 max-w-measure text-pretty type-body-lg">
        visual-check snapshots each part of your UI from its Storybook, compares it with its baseline, a snapshot you
        approved earlier, and shows you each change as a picture.
      </p>
    </>
  )
}

/**
 * The problem, prototype F's: why code review misses visual changes, then the hero's one-line change as code review
 * shows it beside what visual-check shows.
 * @public
 */
export function Problem() {
  const run = exampleRun()

  return (
    <Band id="problem" tone="surface" title="Code review can’t show what changed on screen" intro={<ProblemIntro />}>
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:gap-y-0">
        <CodeReviewPanel file={buttonChange.file} className="min-w-0 lg:col-span-7" />
        <VisualCheckPanel
          button={buttonChange.button}
          variants={buttonChange.variants}
          passed={run.passed}
          changed={run.failures.length}
          className="min-w-0 lg:col-span-5"
        />
      </div>
    </Band>
  )
}
