// How the example run was made, on 2026-12-01 at visual-check 9a597d89: the default Button's classes in
// packages/design-system/src/button/button.tsx, line 24, went from `px-4 py-button-pad-y` (16 and 10 pixels) to an
// arbitrary horizontal padding of 20 pixels and `py-2` (the exact line is `buttonDiff` in the pictures). Both Storybooks were built with `pnpm turbo run build-storybook`, served with `vite preview` on ports
// 6007 and 6008, and checked with the local build of the CLI (0.2.1) in the CI's browser image, linux/amd64, on an
// Apple silicon Mac with Docker Desktop, which gave 11 workers. `test` in packages/design-system, 3 times: 74 passed and
// the same 8 differ each time, in 8.9, 9.6 and 9.2 seconds; the demos show the first, with the order its `✗` lines
// printed in and how many snapshots were done at each. In apps/docs, 129 passed. In CI mode the step summaries said the
// same. Images: the report's PNGs of components-button--default and --variants, cropped, in apps/docs/public/landing/.
// The addon's words come from the design system's Storybook run with `storybook dev` with the change, Check then
// Update on Components/Button/Default. Then the line was put back, byte for byte, and both checks passed: 82 and 129.
// The first run (first-run.ts) is a real init, update and test in a copy of this repo at the same commit with
// visual-check taken out of the design system, the docs app and the test Storybooks deleted, so init found one
// Storybook; it took every default answer.

import { buttonChange } from './button-change'
import type { CheckRun, RunFailure, StoryChange } from './check-run'
import { cliVersion } from './cli-version'

/**
 * The design system's Storybook, as its config names it, which the run checks.
 */
const storybook = 'design-system'

/**
 * What changed in a story, as the CLI says after `differs:`: the pixels that changed and how many are allowed.
 * @public
 */
export function differsMessage(change: StoryChange): string {
  return `${change.changed} differ, ${change.allowed} allowed`
}

/**
 * A story that differs, in a mode or none, as the run reports it.
 */
function failure(story: string, change: StoryChange, mode = ''): RunFailure {
  const modeSuffix = mode === '' ? '' : `.${mode}`

  return {
    storybook,
    story,
    mode,
    snapshot: [storybook, story, mode].filter((part) => part !== '').join('  '),
    message: differsMessage(change),
    pixels: change.changed,
    diff: `.visual-check/report/images/${storybook}/${story}${modeSuffix}.diff.png`,
  }
}

/**
 * The tolerance every snapshot of the design system has: visual-check's default.
 */
const allowed = 20

/**
 * The snapshots the Button change moved, in the order of the Storybook's index, as the end block and the step summary
 * list them: the Button's Default, Variants, Hover and Active stories, each in the light theme and in the dark mode.
 */
const failures: RunFailure[] = [
  failure('components-button--default', buttonChange.button),
  failure('components-button--default', { changed: 1338, allowed }, 'dark'),
  failure('components-button--variants', buttonChange.variants),
  failure('components-button--variants', { changed: 12485, allowed }, 'dark'),
  failure('components-button--hover', { changed: 15756, allowed }),
  failure('components-button--hover', { changed: 15828, allowed }, 'dark'),
  failure('components-button--active', { changed: 13873, allowed }),
  failure('components-button--active', { changed: 13941, allowed }, 'dark'),
]

/**
 * The order the live reporter printed the failures in, as places in `failures`, and how many snapshots were done
 * when each printed.
 */
const printOrder = [
  { place: 1, at: 5 },
  { place: 0, at: 6 },
  { place: 2, at: 7 },
  { place: 5, at: 8 },
  { place: 6, at: 9 },
  { place: 3, at: 10 },
  { place: 7, at: 11 },
  { place: 4, at: 12 },
]

/**
 * The run every demo shows: the check script run at the root of this repo, `~/visual-check`, after the Button change
 * (`buttonChange`), with the CLI this site documents. It is a real run of 2026-12-01, on an Apple silicon Mac with
 * Docker Desktop and 11 workers: the design system's 82 snapshots, of which the Button's Default, Variants, Hover and
 * Active stories differ in both themes (how it was made: the header of this file). On CI the same change fails the
 * job that checks the design system's Storybook and then the site's, whose 129 snapshots all pass: no story of the
 * site uses the default Button size. Their step summaries are `summaries`.
 * @public
 */
export function exampleRun(): CheckRun {
  const version = cliVersion()

  return {
    folder: '~/visual-check',
    header: `visual-check ${version} · test · 82 snapshots · 11 workers`,
    snapshots: 82,
    workers: 11,
    seconds: 8.9,
    passed: 74,
    failures,
    printed: printOrder.map(({ place }) => failures[place] as RunFailure),
    printedAt: printOrder.map(({ at }) => at),
    report: '.visual-check/report/report.json',
    summaries: [
      { heading: `visual-check ${version} · test`, counts: '74 passed · 8 differs', failures },
      { heading: `visual-check ${version} · test`, counts: '129 passed', failures: [] },
    ],
  }
}
