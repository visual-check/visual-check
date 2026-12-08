import { baselinePathOf, readBaseline } from '../baselines/baseline-files.js'
import type { BrokenStory, StoryCapture } from '../capture/capture-session.js'
import type { ReportImages } from '../report/report-document.js'
import type { ReportImageBytes } from '../report/report-folder.js'
import type { VisualDiff, VisualDiffResult } from '../visual-diff/visual-diff.js'
import type { SnapshotToCapture } from './plan-snapshots.js'
import { hostsHitOf, regionsAround } from './remote-content-hint.js'
import {
  brokenResultOf,
  type CaptureStory,
  compareWithBaseline,
  missingResultOf,
  reportedComparisonOf,
  storyToCaptureOf,
  type UnjudgedResult,
} from './snapshot-result.js'

/**
 * What `test` needs besides the run: the visual diff it compares snapshots with, how many more times it captures a
 * snapshot that differs, whether it captures one with no baseline, and what writes a snapshot's images.
 */
export interface TestTools {
  /**
   * The run's visual diff.
   */
  visualDiff: VisualDiff
  /**
   * How many more times a snapshot that differs, or whose story's `play` threw or timed out, is captured before it
   * fails: the config's `retries`.
   */
  retries: number
  /**
   * Whether a snapshot with no baseline is captured, so its image can be shown.
   */
  captureMissing: boolean
  /**
   * Writes a snapshot's images and gives their paths, as the report lists them.
   *
   * @throws {ReportError} When an image can't be written.
   */
  writeImages: (item: SnapshotToCapture, images: Partial<ReportImageBytes>) => Promise<ReportImages>
}

/**
 * A capture of a story that wasn't broken: its snapshot, with how long Storybook's `completing` render step took and,
 * when asked for, the remote content it shows.
 */
type CapturedStory = Extract<StoryCapture, { snapshot: Uint8Array }>

/**
 * A capture that came back as a broken story.
 */
type BrokenCapture = Extract<StoryCapture, { broken: BrokenStory }>

/**
 * A snapshot's baseline: its bytes and the path they were read from.
 */
interface Baseline {
  /**
   * The baseline's bytes.
   */
  bytes: Uint8Array
  /**
   * The baseline's path.
   */
  path: string
}

/**
 * A capture of a snapshot compared with its baseline.
 */
interface ComparedCapture {
  /**
   * The capture.
   */
  capture: CapturedStory
  /**
   * How long the capture took, in ms, leaving out the browser's launch and the comparison.
   */
  elapsedMs: number
  /**
   * What the comparison with the baseline found.
   */
  result: VisualDiffResult
}

/**
 * One capture of a snapshot compared with its baseline, or the broken story it came back as.
 */
type Attempt = ComparedCapture | BrokenCapture

/**
 * The reasons a broken story's capture is retried for: a `play` that threw, and a story that wasn't ready in time.
 */
const retriedReasons: readonly BrokenStory['reason'][] = ['play-threw', 'timeout']

/**
 * How a snapshot is captured on one attempt.
 */
interface AttemptOptions {
  /**
   * Whether the capture also brings back the remote content the snapshot shows.
   */
  findRemoteContent: boolean
  /**
   * Whether a broken story comes with an image of its page, when its page still shows something.
   */
  imageWhenBroken: boolean
  /**
   * Whether the capture has the browser to itself.
   */
  alone: boolean
}

/**
 * What the retries of a snapshot that differs came to: the retry that passed, or the last retry when none did.
 */
type Retries =
  | {
      /**
       * The retry that passed.
       */
      passed: ComparedCapture
    }
  | {
      /**
       * The last retry, which differs or is broken, or `undefined` when there was no retry.
       */
      failed: Attempt | undefined
    }

/**
 * Captures a snapshot and compares it with its baseline. With `findRemoteContent`, the capture also brings back the
 * remote content the snapshot shows, and the comparison is told its boxes, each grown by the device scale factor
 * rounded up, in image pixels, so a failure by pixels says which boxes hold the differing pixels. The time is the
 * capture's alone: it leaves out the browser's launch and the comparison.
 *
 * @throws {BaselineError} When the files differ and the baseline can't be decoded.
 * @throws {SnapshotDecodeError} When the snapshot can't be decoded, which the browser's PNG files rule out.
 * @throws {VisualDiffError} When sharp can't be loaded, or a visual diff thread stops mid-comparison.
 */
async function attemptOf(
  item: SnapshotToCapture,
  captureStory: CaptureStory,
  visualDiff: VisualDiff,
  baseline: Baseline,
  { findRemoteContent, imageWhenBroken, alone }: AttemptOptions,
): Promise<Attempt> {
  let started = performance.now()
  const story = { ...storyToCaptureOf(item), findRemoteContent, imageWhenBroken, ...(alone ? { alone } : {}) }
  const capture = await captureStory(story, () => {
    started = performance.now()
  })

  if ('broken' in capture) {
    return capture
  }

  const elapsedMs = Math.round(performance.now() - started)
  const regions =
    capture.remoteContent === undefined
      ? undefined
      : regionsAround(capture.remoteContent, Math.ceil(item.viewport.deviceScaleFactor))
  const result = await compareWithBaseline(visualDiff, item, baseline.bytes, capture.snapshot, baseline.path, regions)

  return { capture, elapsedMs, result }
}

/**
 * Captures a snapshot that differs again, up to `retries` times, by calling `attempt` for each retry. It stops at the
 * first retry that passes or comes back broken.
 */
async function retryOf(retries: number, attempt: () => Promise<Attempt>): Promise<Retries> {
  let last: Attempt | undefined

  for (let retry = 0; retry < retries; retry += 1) {
    last = await attempt()

    if ('broken' in last) {
      return { failed: last }
    }

    if (last.result.outcome !== 'differs') {
      return { passed: last }
    }
  }

  return { failed: last }
}

/**
 * Captures a snapshot whose story's `play` threw or timed out again, up to `retries` times, by calling `attempt` for
 * each retry. It stops at the first retry that captures the snapshot, giving it with how many retries are left, or at
 * the first that breaks for a reason that isn't retried. Gives `undefined` when no retry captured the snapshot.
 */
async function recoverOf(
  retries: number,
  attempt: () => Promise<Attempt>,
): Promise<{ recovered: ComparedCapture; retriesLeft: number } | undefined> {
  for (let retry = 0; retry < retries; retry += 1) {
    const next = await attempt()

    if (!('broken' in next)) {
      return { recovered: next, retriesLeft: retries - retry - 1 }
    }

    if (!retriedReasons.includes(next.broken.reason)) {
      return undefined
    }
  }

  return undefined
}

/**
 * Gives the hosts of the remote content that holds a retry's differing pixels, each once, in the order of its boxes,
 * when every differing pixel lies inside that remote content. Gives `undefined` when there was no retry, when it's
 * broken or differs in size, when its remote content is unknown, or when a differing pixel lies outside it.
 */
function remoteHostsOf(retry: Attempt | undefined): string[] | undefined {
  if (retry === undefined || 'broken' in retry) {
    return undefined
  }

  const { capture, result } = retry

  if (result.outcome !== 'differs' || result.reason !== 'pixels' || result.regionsHit === undefined) {
    return undefined
  }

  return hostsHitOf(capture.remoteContent ?? [], result.regionsHit)
}

/**
 * Gives the result of a snapshot whose first capture came back broken. An image of its page that came with it is
 * written as its snapshot.
 *
 * @throws {ReportError} When the image can't be written.
 */
async function brokenFirstResultOf(
  item: SnapshotToCapture,
  first: BrokenCapture,
  writeImages: TestTools['writeImages'],
): Promise<UnjudgedResult> {
  const brokenResult = brokenResultOf(first.broken, { attempts: 1, console: first.console })

  if (first.image === undefined) {
    return brokenResult
  }

  return { ...brokenResult, images: await writeImages(item, { snapshot: first.image }) }
}

/**
 * Tests a snapshot with no baseline: reports it without a capture or, with `captureMissing`, captures it once and
 * writes its snapshot. A capture that comes back broken makes it broken, like any broken first capture.
 *
 * @throws {ReportError} When the image can't be written.
 */
async function testMissing(
  item: SnapshotToCapture,
  captureStory: CaptureStory,
  { captureMissing, writeImages }: TestTools,
): Promise<UnjudgedResult> {
  if (!captureMissing) {
    return missingResultOf()
  }

  const capture = await captureStory({ ...storyToCaptureOf(item), imageWhenBroken: true })

  if ('broken' in capture) {
    return await brokenFirstResultOf(item, capture, writeImages)
  }

  return {
    ...missingResultOf(),
    attempts: 1,
    completingMs: capture.completingMs,
    console: capture.console,
    images: await writeImages(item, { snapshot: capture.snapshot }),
  }
}

/**
 * Gives the result of a snapshot's first capture that was captured, or of the retry that took the place of a first
 * capture whose story's `play` threw. A capture that passes passes. One that differs has its baseline, snapshot and
 * visual diff written at once, then `retryAll` captures it again: the first retry that passes makes it pass, flaky,
 * and otherwise it differs with this capture's message, naming the hosts of the remote content its last retry differs
 * only inside, for a hint. `attempts` gives how many captures were asked for, read once the retries are done.
 *
 * @throws {ReportError} When an image can't be written.
 */
async function judgeCaptured(
  item: SnapshotToCapture,
  baseline: Uint8Array,
  { capture, elapsedMs, result }: ComparedCapture,
  retryAll: () => Promise<Retries>,
  attempts: () => number,
  { writeImages }: TestTools,
): Promise<UnjudgedResult> {
  if (result.outcome !== 'differs') {
    return {
      status: 'passed',
      detail: `${elapsedMs} ms`,
      attempts: attempts(),
      completingMs: capture.completingMs,
      console: capture.console,
    }
  }

  const images = await writeImages(item, {
    baseline,
    snapshot: capture.snapshot,
    diff: result.diff,
  })
  const listed = { comparison: reportedComparisonOf(result), console: capture.console, images }
  const retried = await retryAll()

  if ('failed' in retried) {
    const hosts = result.reason === 'pixels' ? remoteHostsOf(retried.failed) : undefined

    return {
      status: 'differs',
      detail: `differs: ${result.message}`,
      attempts: attempts(),
      completingMs: capture.completingMs,
      ...listed,
      ...(hosts === undefined ? {} : { hintHosts: hosts }),
    }
  }

  const { passed } = retried

  return {
    status: 'passed',
    detail: `${passed.elapsedMs} ms · flaky`,
    attempts: attempts(),
    completingMs: passed.capture.completingMs,
    flaky: true,
    ...listed,
  }
}

/**
 * Tests one snapshot: a missing baseline is reported without a capture, or with one when `captureMissing` says so,
 * never retried, and a snapshot passes when it differs from its baseline by no more than the story's tolerance. One
 * that differs beyond it, or in size, has its baseline, snapshot and visual diff written at once, then is captured
 * again, up to `retries` more times, each capture a fresh one that also brings back the remote content it shows. The
 * first retry that passes makes the snapshot pass, flaky. A retry that comes back broken stops the retries. When no
 * retry passes, the snapshot differs with its first capture's message, and the report keeps that capture's images. When
 * both the first capture and the last retry differ by pixels, and every differing pixel of the last retry lies inside
 * its remote content, give or take the device scale factor rounded up, the result names those hosts, for a hint.
 *
 * A first capture broken because the story's `play` threw or it timed out is captured again too, from the same
 * `retries`, while each retry breaks for one of those reasons. Once a capture of the snapshot has timed out, each
 * retry has the browser to itself: it waits for the run's captures in flight and holds back new ones, so a story that
 * only ran out of time under load gets a fair try. The first retry that captures the snapshot takes its place: a pass
 * makes the snapshot pass, flaky, listed with the first capture's broken story, console messages and image, and one
 * that differs is retried with the retries left, as a first capture that differs is. The page errors of the broken
 * captures before it then don't count. When no retry captures the snapshot, it's broken with the first capture's
 * broken story. A first capture broken for any other reason isn't retried.
 *
 * The first capture asks for an image of the story's page should it break; retries don't, since a broken retry keeps
 * the first capture's images. A broken first capture that came with an image of its page has it written as its
 * snapshot. It asks for a capture only once it has read the baseline. A pass's time is the passing capture's alone: it
 * leaves out the browser's launch and the comparison. The result counts the captures it asked for and carries what the
 * report lists: the first capture's console messages and, for a snapshot that differs or passed only on a retry, its
 * comparison and images, and the hosts a hint names.
 *
 * @throws {BaselineError} When the baseline can't be read or decoded.
 * @throws {ReportError} When an image can't be written.
 * @throws {SnapshotDecodeError} When the snapshot can't be decoded, which the browser's PNG files rule out.
 * @throws {VisualDiffError} When sharp can't be loaded, or a visual diff thread stops mid-comparison.
 */
export async function testSnapshot(
  item: SnapshotToCapture,
  captureStory: CaptureStory,
  tools: TestTools,
): Promise<UnjudgedResult> {
  const { visualDiff, retries, writeImages } = tools
  const path = baselinePathOf(item.storybook.baselines, item.key)
  const bytes = await readBaseline(path)

  if (bytes === undefined) {
    return await testMissing(item, captureStory, tools)
  }

  let attempts = 0
  let timedOut = false
  const attempt = async (options: Omit<AttemptOptions, 'alone'>): Promise<Attempt> => {
    attempts += 1

    const next = await attemptOf(item, captureStory, visualDiff, { bytes, path }, { ...options, alone: timedOut })

    timedOut ||= 'broken' in next && next.broken.reason === 'timeout'

    return next
  }
  const retry = (): Promise<Attempt> => attempt({ findRemoteContent: true, imageWhenBroken: false })
  const first = await attempt({ findRemoteContent: false, imageWhenBroken: true })

  if (!('broken' in first)) {
    return await judgeCaptured(
      item,
      bytes,
      first,
      () => retryOf(retries, retry),
      () => attempts,
      tools,
    )
  }

  const recovery = retriedReasons.includes(first.broken.reason) ? await recoverOf(retries, retry) : undefined

  if (recovery === undefined) {
    return { ...(await brokenFirstResultOf(item, first, writeImages)), attempts }
  }

  // The broken captures are every capture but the one that recovered, so far.
  const discardedLoads = attempts - 1
  const { recovered, retriesLeft } = recovery

  if (recovered.result.outcome !== 'differs') {
    const brokenResult = await brokenFirstResultOf(item, first, writeImages)

    return {
      ...brokenResult,
      status: 'passed',
      detail: `${recovered.elapsedMs} ms · flaky`,
      attempts,
      completingMs: recovered.capture.completingMs,
      flaky: true,
      discardedLoads,
    }
  }

  return {
    ...(await judgeCaptured(
      item,
      bytes,
      recovered,
      () => retryOf(retriesLeft, retry),
      () => attempts,
      tools,
    )),
    discardedLoads,
  }
}
