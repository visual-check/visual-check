import type { CheckRun, ModalChange, RunFailure, StoryChange } from '@/landing/pictures/check-run'
import { buttonChange } from './button-change'
import { cliVersion } from './cli-version'

/**
 * The Storybook the example run checks.
 */
const storybook = 'web'

/**
 * What changed in a story, as the CLI says after `differs:`: the pixels that changed, how many are allowed and, for a
 * snapshot at a scale, the tolerance they were multiplied from.
 * @public
 */
export function differsMessage(change: StoryChange | ModalChange): string {
  const scaled = 'scale' in change ? ` (${change.tolerance} at scale ${change.scale})` : ''

  return `${change.changed} differ, ${change.allowed} allowed${scaled}`
}

/**
 * A story that differs, in a mode or none, as the run reports it.
 */
function failure(story: string, change: StoryChange | ModalChange, mode = ''): RunFailure {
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
 * The run every demo shows, from the CLI this site documents: 108 snapshots of the web Storybook, at the root of the
 * repo in `~/acme`, with 4 workers, in which the Button change moved the Button and modal stories (`buttonChange`). On
 * CI the same check runs in two shards, and the first holds both stories.
 * @public
 */
export function exampleRun(): CheckRun {
  const version = cliVersion()
  const { button, modal } = buttonChange

  return {
    folder: '~/acme',
    header: `visual-check ${version} · test · 108 snapshots · 4 workers`,
    snapshots: 108,
    workers: 4,
    seconds: 11.4,
    passed: 106,
    failures: [failure('components-button--default', button), failure('components-modal--default', modal, modal.mode)],
    report: '.visual-check/report/report.json',
    shard: { index: 1, count: 2, heading: `visual-check ${version} · test · shard 1/2`, passed: 52 },
  }
}
