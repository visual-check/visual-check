import type { ReportTimedOutFile, ReportTimeoutsHint } from '../report/report-document.js'
import type { SnapshotResult } from './snapshot-result.js'

/**
 * The fewest snapshots that must time out in one run for the hint.
 */
const minTimedOut = 5

/**
 * The smallest share of a run's finished snapshots that must time out for the hint.
 */
const minTimedOutShare = 0.03

/**
 * How many stories files the hint names, those with the most timeouts.
 */
const namedFileCount = 3

/**
 * What the hint reads of a planned snapshot: its Storybook's name and its stories file.
 */
interface SnapshotPlace {
  /**
   * The snapshot's Storybook.
   */
  storybook: { name: string }
  /**
   * The snapshot's story.
   */
  story: { importPath: string }
}

/**
 * Whether a snapshot's first attempt timed out: a broken story whose reason is `timeout`, or a flaky pass that keeps
 * the first attempt's broken story with that reason, so a retry that recovers still counts.
 */
function timedOut(result: SnapshotResult): boolean {
  return result.broken?.reason === 'timeout'
}

/**
 * Gives the stories files the timed-out snapshots belong to, the most timeouts first, and in planned order among equal
 * counts. Gives the first 3.
 */
function timedOutFilesOf(items: readonly SnapshotPlace[]): ReportTimedOutFile[] {
  const files = new Map<string, ReportTimedOutFile>()

  for (const { storybook, story } of items) {
    const key = `${storybook.name}\n${story.importPath}`
    const file = files.get(key) ?? { storybook: storybook.name, importPath: story.importPath, timedOut: 0 }

    file.timedOut += 1
    files.set(key, file)
  }

  // Array.prototype.sort is stable, so equal counts keep their planned order.
  return [...files.values()].sort((a, b) => b.timedOut - a.timedOut).slice(0, namedFileCount)
}

/**
 * Gives the hint on a run whose snapshots timed out in numbers that point at the machine rather than the stories: the
 * first attempts of at least 5 timed out, flaky passes included, they're at least 3% of the snapshots that finished,
 * and more than one worker captured at once. It names the 3 stories files with the most timeouts and suggests half
 * the workers, rounded down, then a larger `readyTimeout` for those files. Gives none otherwise. `results` holds each
 * item's result by index, `undefined` for one that didn't finish.
 */
export function timeoutsHintOf(
  items: readonly SnapshotPlace[],
  results: readonly (SnapshotResult | undefined)[],
  workers: number,
): ReportTimeoutsHint | undefined {
  const finished = items.flatMap((item, index) => {
    const result = results[index]

    return result === undefined ? [] : [{ item, result }]
  })
  const timedOutItems = finished.filter(({ result }) => timedOut(result)).map(({ item }) => item)
  const count = timedOutItems.length

  if (workers < 2 || count < minTimedOut || count < finished.length * minTimedOutShare) {
    return undefined
  }

  const suggestedWorkers = Math.floor(workers / 2)
  const files = timedOutFilesOf(timedOutItems)

  return {
    kind: 'timeouts',
    timedOut: count,
    workers,
    suggestedWorkers,
    files,
    message: timeoutsHintMessageOf({ count, finished: finished.length, workers, suggestedWorkers, files }),
  }
}

/**
 * Lists words as `a`, `a and b` or `a, b and c`.
 */
function listOf(words: readonly string[]): string {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
}

/**
 * Gives where the timeouts were: all of them in one file, or how many in each named file.
 */
function whereOf(count: number, files: readonly ReportTimedOutFile[]): string {
  const [first] = files

  if (files.length === 1 && first !== undefined && first.timedOut === count) {
    return `all of them in ${first.importPath}`
  }

  return listOf(
    files.map(({ importPath, timedOut }, index) => `${timedOut}${index === 0 ? ' of them' : ''} in ${importPath}`),
  )
}

/**
 * Gives the hint's message: how many snapshots timed out and in which files, that so many under that many workers
 * usually means each page got too little of the machine, the `--workers` to try first, and a larger `readyTimeout` in
 * those files' meta second.
 */
function timeoutsHintMessageOf(facts: {
  count: number
  finished: number
  workers: number
  suggestedWorkers: number
  files: readonly ReportTimedOutFile[]
}): string {
  const { count, finished, workers, suggestedWorkers, files } = facts
  const those = files.length === 1 ? 'that file still times out, give it' : 'those files still time out, give them'

  return (
    `${count} of ${finished} snapshots timed out, ${whereOf(count, files)}. With ${workers} workers capturing at ` +
    'once, that usually means each page got too little of the machine, not that the stories are slow. ' +
    `Try --workers ${suggestedWorkers} first. If ${those} a larger readyTimeout in the meta.`
  )
}
