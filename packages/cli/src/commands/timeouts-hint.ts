import type { ReportTimeoutsHint } from '../report/report-document.js'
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
 * Gives the hint on a run whose snapshots timed out in numbers that point at the machine rather than the stories: at
 * least 5 broke as `timeout`, they're at least 3% of the snapshots that finished, and more than one worker captured at
 * once. It suggests half the workers, rounded down. Gives none otherwise.
 */
export function timeoutsHintOf(
  results: readonly (SnapshotResult | undefined)[],
  workers: number,
): ReportTimeoutsHint | undefined {
  const finished = results.filter((result) => result !== undefined)
  const timedOut = finished.filter(({ status, broken }) => status === 'broken' && broken?.reason === 'timeout').length

  if (workers < 2 || timedOut < minTimedOut || timedOut < finished.length * minTimedOutShare) {
    return undefined
  }

  const suggestedWorkers = Math.floor(workers / 2)

  return {
    kind: 'timeouts',
    timedOut,
    workers,
    suggestedWorkers,
    message: timeoutsHintMessageOf(timedOut, finished.length, workers, suggestedWorkers),
  }
}

/**
 * Gives the hint's message: how many snapshots timed out, that so many under that many workers usually means each page
 * got too little of the machine, and the `--workers` to try before raising `readyTimeout`.
 */
function timeoutsHintMessageOf(timedOut: number, finished: number, workers: number, suggested: number): string {
  return (
    `${timedOut} of ${finished} snapshots timed out. With ${workers} workers capturing at once, that usually means ` +
    'each page got too little of the machine, not that the stories are slow. ' +
    `Try --workers ${suggested} before raising readyTimeout.`
  )
}
