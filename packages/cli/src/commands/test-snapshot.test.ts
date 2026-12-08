import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { baselineStemOf } from '../baselines/baseline-files.js'
import type { BrokenStory, StoryCapture, StoryToCapture } from '../capture/capture-session.js'
import type { ConsoleMessage } from '../capture/driver/driver.js'
import { writeReportImages } from '../report/report-folder.js'
import { greyPng, whitePixels } from '../visual-diff/images.fixture.js'
import { createVisualDiff } from '../visual-diff/visual-diff.js'
import type { SnapshotToCapture } from './plan-snapshots.js'
import type { CaptureStory, StoryToTake } from './snapshot-result.js'
import { type TestTools, testSnapshot } from './test-snapshot.js'

/**
 * A black PNG file of 10 × 10 pixels.
 */
const black = new Uint8Array(await greyPng(10, 10, 0))

/**
 * A white PNG file of 10 × 10 pixels, whose 100 pixels all differ from `black`'s.
 */
const white = new Uint8Array(await greyPng(10, 10, 255))

/**
 * `black` with 3 white pixels: within the default tolerance of `black`.
 */
const threeWhite = new Uint8Array(await greyPng(10, 10, 0, whitePixels(3, 10)))

/**
 * A black PNG file of 10 × 12 pixels: the size differs from `black`'s.
 */
const taller = new Uint8Array(await greyPng(10, 12, 0))

/**
 * An image of a broken story's page.
 */
const brokenImage = new Uint8Array(await greyPng(10, 10, 128))

/**
 * The console messages of the first capture.
 */
const firstConsole: ConsoleMessage[] = [{ kind: 'console.log', text: 'first' }]

/**
 * The broken story the fake gives for a story whose `play` threw.
 */
const brokenStory: BrokenStory = {
  reason: 'play-threw',
  message: "The story's play function threw Boom.",
  errorText: 'Boom',
  stack: [],
}

/**
 * The broken story the fake gives for a story that wasn't ready in time.
 */
const timedOut: BrokenStory = {
  reason: 'timeout',
  message: 'The story was not ready within 10000 ms.',
  readyTimeoutMs: 10_000,
  readyTimeoutSetIn: 'config',
}

/**
 * The broken story the fake gives for a page that crashed, which is never retried.
 */
const crashed: BrokenStory = {
  reason: 'crashed',
  message:
    'The page crashed while playing, usually because it ran out of memory. Fewer workers leave each page more memory.',
}

/**
 * The visual diff every test compares with, closed after the last test.
 */
const visualDiff = createVisualDiff()

afterAll(async () => {
  await visualDiff.close()
})

/**
 * The folders the tests made, removed after each test.
 */
const folders: string[] = []

afterEach(() => {
  for (const folder of folders.splice(0)) {
    rmSync(folder, { recursive: true, force: true })
  }
})

/**
 * A snapshot to test, its report folder and the tools to test it with.
 */
interface TestSetup {
  /**
   * The snapshot.
   */
  item: SnapshotToCapture
  /**
   * The report folder.
   */
  reportFolder: string
  /**
   * What `test` is given.
   */
  tools: TestTools
}

/**
 * Builds the default capture of story `a`, holding `baseline` as its baseline when given, with a report folder of its
 * own and `retries` retries.
 */
function setupOf(baseline: Uint8Array | undefined, retries: number): TestSetup {
  const folder = mkdtempSync(join(tmpdir(), 'visual-check-test-'))
  const reportFolder = join(folder, 'report')

  folders.push(folder)

  if (baseline !== undefined) {
    writeFileSync(join(folder, 'a.png'), baseline)
  }

  return {
    item: {
      storybook: {
        name: 'web',
        dir: '/web',
        configDir: '/web/.storybook',
        baselines: folder,
        url: 'http://web.test',
        exclude: [],
      },
      story: { id: 'a', title: 'Title', name: 'Name', importPath: './a.stories.tsx' },
      mode: undefined,
      key: 'a',
      selected: true,
      options: {},
      tolerance: { color: 0.01, pixels: 20 },
      pageErrorPolicy: { check: 'fail', expected: [], storyExpected: [] },
      realRequestPolicy: { check: 'off', silenceHosts: [] },
      viewport: { width: 10, height: 10, deviceScaleFactor: 1, touch: false },
      globals: {},
    },
    reportFolder,
    tools: {
      visualDiff,
      writeImages: (item, images) =>
        writeReportImages(reportFolder, item.storybook.name, baselineStemOf(item.key), images),
      retries,
      captureMissing: false,
    },
  }
}

/**
 * A fake `CaptureStory` that gives `captures` in order, one per call, and throws when asked for more.
 */
function captureStoryOf(captures: readonly StoryCapture[]): CaptureStory {
  const queue = [...captures]

  return async () => {
    const capture = queue.shift()

    if (capture === undefined) {
      throw new Error('The test gave too few captures.')
    }

    return capture
  }
}

/**
 * A capture of `snapshot`, with `console` as its console messages, none when not given.
 */
function captureOf(snapshot: Uint8Array, console: ConsoleMessage[] = []): StoryCapture {
  return { snapshot, completingMs: undefined, console, pageErrors: [] }
}

/**
 * Reads a report image's bytes.
 */
function reportImageAt(reportFolder: string, path: string): Uint8Array {
  return new Uint8Array(readFileSync(join(reportFolder, path)))
}

describe('testSnapshot', () => {
  it('takes no capture of a missing baseline unless asked to', async () => {
    const { item, tools } = setupOf(undefined, 2)

    expect(await testSnapshot(item, captureStoryOf([]), tools)).toMatchObject({ status: 'missing', attempts: 0 })
  })

  it('captures a missing baseline once when asked to, with its snapshot as its only image', async () => {
    const { item, reportFolder, tools } = setupOf(undefined, 2)
    const asked: StoryToCapture[] = []
    const captureStory: CaptureStory = async (story) => {
      asked.push(story)

      return { ...captureOf(white, firstConsole), completingMs: 7 }
    }
    const result = await testSnapshot(item, captureStory, { ...tools, captureMissing: true })

    expect(result).toStrictEqual({
      status: 'missing',
      detail: 'missing: no baseline yet; run visual-check update to write it',
      attempts: 1,
      completingMs: 7,
      console: firstConsole,
      images: { baseline: null, snapshot: 'images/web/a.snapshot.png', diff: null, compared: null },
    })
    expect(asked).toMatchObject([{ id: 'a', imageWhenBroken: true }])
    expect(reportImageAt(reportFolder, 'images/web/a.snapshot.png')).toEqual(white)
    expect(existsSync(join(item.storybook.baselines, 'a.png'))).toBe(false)
  })

  it('gives a missing baseline whose capture is broken as broken, with the image of its page', async () => {
    const { item, reportFolder, tools } = setupOf(undefined, 2)
    const captures: StoryCapture[] = [
      { broken: brokenStory, console: firstConsole, pageErrors: [], image: brokenImage },
    ]
    const result = await testSnapshot(item, captureStoryOf(captures), { ...tools, captureMissing: true })

    expect(result).toStrictEqual({
      status: 'broken',
      detail: `broken: ${brokenStory.message}`,
      attempts: 1,
      broken: brokenStory,
      console: firstConsole,
      images: { baseline: null, snapshot: 'images/web/a.snapshot.png', diff: null, compared: null },
    })
    expect(reportImageAt(reportFolder, 'images/web/a.snapshot.png')).toEqual(brokenImage)
  })

  it('passes in one capture, with its console messages and nothing more to list', async () => {
    const { item, tools } = setupOf(black, 2)
    const result = await testSnapshot(item, captureStoryOf([captureOf(threeWhite, firstConsole)]), tools)

    expect(result).toMatchObject({ status: 'passed', attempts: 1, console: firstConsole })
    expect(result.comparison).toBeUndefined()
    expect(result.images).toBeUndefined()
  })

  it("counts every retry of a snapshot that differs, listing the first capture's comparison, console and images", async () => {
    const { item, reportFolder, tools } = setupOf(black, 2)
    const captures = [captureOf(white, firstConsole), captureOf(white), captureOf(white)]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toStrictEqual({
      status: 'differs',
      detail: 'differs: 100 differ, 20 allowed',
      attempts: 3,
      completingMs: undefined,
      comparison: {
        reason: 'pixels',
        message: '100 differ, 20 allowed',
        differ: 100,
        allowed: 20,
        baselineSize: { width: 10, height: 10 },
        snapshotSize: { width: 10, height: 10 },
      },
      console: firstConsole,
      images: {
        baseline: 'images/web/a.baseline.png',
        snapshot: 'images/web/a.snapshot.png',
        diff: 'images/web/a.diff.png',
        compared: null,
      },
    })
    expect(reportImageAt(reportFolder, 'images/web/a.baseline.png')).toEqual(black)
    expect(reportImageAt(reportFolder, 'images/web/a.snapshot.png')).toEqual(white)
    expect(existsSync(join(reportFolder, 'images/web/a.diff.png'))).toBe(true)
  })

  it('lists a size difference by its sizes', async () => {
    const { item, tools } = setupOf(black, 0)
    const result = await testSnapshot(item, captureStoryOf([captureOf(taller)]), tools)

    expect(result).toMatchObject({
      status: 'differs',
      attempts: 1,
      comparison: { reason: 'size', baselineSize: { width: 10, height: 10 }, snapshotSize: { width: 10, height: 12 } },
    })
  })

  it("passes flaky on a retry, listing the first capture's comparison, console and images", async () => {
    const { item, reportFolder, tools } = setupOf(black, 2)
    const captures = [captureOf(white, firstConsole), captureOf(black, [{ kind: 'console.log', text: 'retry' }])]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toMatchObject({
      status: 'passed',
      flaky: true,
      attempts: 2,
      comparison: { reason: 'pixels', differ: 100 },
      console: firstConsole,
      images: { snapshot: 'images/web/a.snapshot.png' },
    })
    expect(reportImageAt(reportFolder, 'images/web/a.snapshot.png')).toEqual(white)
  })

  it('counts a retry that broke, keeping the first capture as the one listed', async () => {
    const { item, tools } = setupOf(black, 3)
    const captures: StoryCapture[] = [
      captureOf(white, firstConsole),
      captureOf(white),
      { broken: brokenStory, pageErrors: [] },
    ]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toMatchObject({ status: 'differs', attempts: 3, console: firstConsole })
    expect(result.broken).toBeUndefined()
  })

  it('names the hosts of the remote content a difference lies inside', async () => {
    const { item, tools } = setupOf(black, 1)
    const box = { host: 'cdn.test', x: 0, y: 0, width: 10, height: 10 }
    const captures: StoryCapture[] = [captureOf(white), { ...captureOf(white), remoteContent: [box] }]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toMatchObject({ status: 'differs', hintHosts: ['cdn.test'] })
  })

  it("leaves a broken story's image of its page as its snapshot, with its broken story and console", async () => {
    const { item, reportFolder, tools } = setupOf(black, 2)
    const captures: StoryCapture[] = [{ broken: crashed, console: firstConsole, pageErrors: [], image: brokenImage }]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toStrictEqual({
      status: 'broken',
      detail: `broken: ${crashed.message}`,
      attempts: 1,
      broken: crashed,
      console: firstConsole,
      images: { baseline: null, snapshot: 'images/web/a.snapshot.png', diff: null, compared: null },
    })
    expect(reportImageAt(reportFolder, 'images/web/a.snapshot.png')).toEqual(brokenImage)
  })

  it('writes nothing for a broken story with no image and no page', async () => {
    const { item, reportFolder, tools } = setupOf(black, 2)
    const result = await testSnapshot(item, captureStoryOf([{ broken: crashed, pageErrors: [] }]), tools)

    expect(result).toStrictEqual({
      status: 'broken',
      detail: `broken: ${crashed.message}`,
      attempts: 1,
      broken: crashed,
    })
    expect(existsSync(reportFolder)).toBe(false)
  })

  it("passes flaky on a retry after its play threw, listing the first capture's broken story, console and image", async () => {
    const { item, reportFolder, tools } = setupOf(black, 2)
    const asked: StoryToCapture[] = []
    const queue: StoryCapture[] = [
      { broken: brokenStory, console: firstConsole, pageErrors: [], image: brokenImage },
      { ...captureOf(threeWhite), completingMs: 5 },
    ]
    const captureStory: CaptureStory = async (story) => {
      asked.push(story)

      return queue.shift() ?? captureOf(black)
    }
    const result = await testSnapshot(item, captureStory, tools)

    expect(result).toStrictEqual({
      status: 'passed',
      detail: expect.stringMatching(/^\d+ ms · flaky$/),
      attempts: 2,
      completingMs: 5,
      flaky: true,
      broken: brokenStory,
      console: firstConsole,
      images: { baseline: null, snapshot: 'images/web/a.snapshot.png', diff: null, compared: null },
      discardedLoads: 1,
    })
    expect(asked).toMatchObject([{ imageWhenBroken: true }, { imageWhenBroken: false }])
    expect(reportImageAt(reportFolder, 'images/web/a.snapshot.png')).toEqual(brokenImage)
  })

  it('retries while play throws, up to retries, and stays broken with the first capture when none captures', async () => {
    const { item, tools } = setupOf(black, 2)
    const later: BrokenStory = { ...brokenStory, message: 'Later.' }
    const captures: StoryCapture[] = [
      { broken: brokenStory, console: firstConsole, pageErrors: [] },
      { broken: later, pageErrors: [] },
      { broken: later, pageErrors: [] },
    ]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toStrictEqual({
      status: 'broken',
      detail: `broken: ${brokenStory.message}`,
      attempts: 3,
      broken: brokenStory,
      console: firstConsole,
    })
  })

  it('stops retrying a story whose play threw once a retry breaks for a reason that is not retried', async () => {
    const { item, tools } = setupOf(black, 3)
    const captures: StoryCapture[] = [
      { broken: brokenStory, pageErrors: [] },
      { broken: crashed, pageErrors: [] },
    ]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toMatchObject({ status: 'broken', attempts: 2, broken: brokenStory })
  })

  it("doesn't retry a crashed page", async () => {
    const { item, tools } = setupOf(black, 2)
    const result = await testSnapshot(item, captureStoryOf([{ broken: crashed, pageErrors: [] }]), tools)

    expect(result).toMatchObject({ status: 'broken', attempts: 1, broken: crashed })
  })

  it("passes flaky on a retry alone after it timed out, listing the first capture's broken story", async () => {
    const { item, tools } = setupOf(black, 2)
    const asked: StoryToTake[] = []
    const queue: StoryCapture[] = [
      { broken: timedOut, console: firstConsole, pageErrors: [] },
      { ...captureOf(black), completingMs: 5 },
    ]
    const captureStory: CaptureStory = async (story) => {
      asked.push(story)

      return queue.shift() ?? captureOf(black)
    }
    const result = await testSnapshot(item, captureStory, tools)

    expect(result).toStrictEqual({
      status: 'passed',
      detail: expect.stringMatching(/^\d+ ms · flaky$/),
      attempts: 2,
      completingMs: 5,
      flaky: true,
      broken: timedOut,
      console: firstConsole,
      discardedLoads: 1,
    })
    expect(asked[0]?.alone).toBeUndefined()
    expect(asked[1]?.alone).toBe(true)
  })

  it('retries a story that timed out while retries time out, each alone, and stays broken with the first capture', async () => {
    const { item, tools } = setupOf(black, 2)
    const asked: StoryToTake[] = []
    const queue: StoryCapture[] = [
      { broken: timedOut, console: firstConsole, pageErrors: [] },
      { broken: timedOut, pageErrors: [] },
      { broken: timedOut, pageErrors: [] },
    ]
    const captureStory: CaptureStory = async (story) => {
      asked.push(story)

      return queue.shift() ?? captureOf(black)
    }
    const result = await testSnapshot(item, captureStory, tools)

    expect(result).toStrictEqual({
      status: 'broken',
      detail: `broken: ${timedOut.message}`,
      attempts: 3,
      broken: timedOut,
      console: firstConsole,
    })
    expect(asked.map((story) => story.alone)).toStrictEqual([undefined, true, true])
  })

  it('goes on retrying, alone, a story whose play threw once a retry times out', async () => {
    const { item, tools } = setupOf(black, 3)
    const asked: StoryToTake[] = []
    const queue: StoryCapture[] = [
      { broken: brokenStory, pageErrors: [] },
      { broken: timedOut, pageErrors: [] },
      captureOf(black),
    ]
    const captureStory: CaptureStory = async (story) => {
      asked.push(story)

      return queue.shift() ?? captureOf(black)
    }
    const result = await testSnapshot(item, captureStory, tools)

    expect(result).toMatchObject({ status: 'passed', flaky: true, attempts: 3, broken: brokenStory, discardedLoads: 2 })
    expect(asked.map((story) => story.alone)).toStrictEqual([undefined, undefined, true])
  })

  it("doesn't retry a story that timed out with retries off", async () => {
    const { item, tools } = setupOf(black, 0)
    const result = await testSnapshot(item, captureStoryOf([{ broken: timedOut, pageErrors: [] }]), tools)

    expect(result).toMatchObject({ status: 'broken', attempts: 1, broken: timedOut })
  })

  it("doesn't retry a story whose play threw with retries off", async () => {
    const { item, tools } = setupOf(black, 0)
    const result = await testSnapshot(item, captureStoryOf([{ broken: brokenStory, pageErrors: [] }]), tools)

    expect(result).toMatchObject({ status: 'broken', attempts: 1, broken: brokenStory })
  })

  it("retries a capture that differs after its play threw with the retries left, listing that capture's diff", async () => {
    const { item, reportFolder, tools } = setupOf(black, 2)
    const captures: StoryCapture[] = [
      { broken: brokenStory, console: firstConsole, pageErrors: [], image: brokenImage },
      captureOf(white, [{ kind: 'console.log', text: 'recovered' }]),
      captureOf(white),
    ]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toMatchObject({
      status: 'differs',
      attempts: 3,
      comparison: { reason: 'pixels', differ: 100 },
      console: [{ kind: 'console.log', text: 'recovered' }],
      images: { snapshot: 'images/web/a.snapshot.png', diff: 'images/web/a.diff.png' },
      discardedLoads: 1,
    })
    expect(result.broken).toBeUndefined()
    expect(reportImageAt(reportFolder, 'images/web/a.snapshot.png')).toEqual(white)
  })

  it('passes flaky when a capture that differs after its play threw passes on a retry', async () => {
    const { item, tools } = setupOf(black, 2)
    const captures: StoryCapture[] = [{ broken: brokenStory, pageErrors: [] }, captureOf(white), captureOf(black)]
    const result = await testSnapshot(item, captureStoryOf(captures), tools)

    expect(result).toMatchObject({ status: 'passed', flaky: true, attempts: 3, discardedLoads: 1 })
  })
})
