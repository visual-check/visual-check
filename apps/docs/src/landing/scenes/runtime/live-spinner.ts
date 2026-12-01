import type { SceneTimeline } from './scene'

/**
 * The live reporter's spinner frames.
 */
const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'

/**
 * The spinner counts this many snapshots a frame, as prototype F's terminal does.
 */
const snapshotsPerFrame = 3

/**
 * How long a frame of the spinner lasts.
 */
const frameMs = 52

/**
 * A duration under a minute, as every demo run is, as the CLI's reporter words it
 * (`packages/cli/src/reporter/duration.ts`): whole milliseconds under a second, such as `300 ms`, then tenths of a
 * second, such as `11.4s`.
 * @public
 */
export function durationOf(ms: number): string {
  const whole = Math.max(0, Math.round(ms))

  return whole < 1000 ? `${whole} ms` : `${(Math.floor(whole / 100) / 10).toFixed(1)}s`
}

/**
 * The spinner line's words after its frame, as the live reporter's `progressLineOf` builds them: the snapshots done of
 * the total, the workers, and how long the run has taken.
 * @public
 */
export function progressWordsOf(done: number, total: number, workers: number, elapsedMs: number): string {
  return `${done}/${total} ${total === 1 ? 'snapshot' : 'snapshots'} · ${workers} ${workers === 1 ? 'worker' : 'workers'} · ${durationOf(elapsedMs)}`
}

/**
 * Turns the live reporter's spinner on a picture's spinner line, whose data attributes carry the run's totals
 * (`spinnerAttributes`): it counts the snapshots up to the total at the run's pace, a frame at a time, calling
 * `onFrame` with the count before each frame is drawn, then empties the line, as the reporter clears it at the end.
 * @public
 */
export async function spin(t: SceneTimeline, spinner: Element, onFrame?: (done: number) => void) {
  const snapshots = Number(spinner.getAttribute('data-snapshots'))
  const workers = Number(spinner.getAttribute('data-workers'))
  const ms = Number(spinner.getAttribute('data-seconds')) * 1000

  for (let done = 0, frame = 0; done <= snapshots; done += snapshotsPerFrame, frame++) {
    onFrame?.(done)
    spinner.textContent = `${frames[frame % frames.length]} ${progressWordsOf(done, snapshots, workers, (done / snapshots) * ms)}`
    await t.wait(frameMs)
  }

  spinner.textContent = ''
}
