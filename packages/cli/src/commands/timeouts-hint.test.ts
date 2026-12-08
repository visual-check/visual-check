import { describe, expect, it } from 'vitest'
import type { SnapshotResult } from './snapshot-result.js'
import { timeoutsHintOf } from './timeouts-hint.js'

/**
 * A snapshot that passed.
 */
const passed: SnapshotResult = {
  status: 'passed',
  detail: '',
  attempts: 1,
  pageErrors: [],
  staleExpectedPageErrors: [],
  realRequests: [],
}

/**
 * The broken story of a first attempt that timed out.
 */
const timeoutStory = {
  reason: 'timeout',
  message: 'Not ready.',
  readyTimeoutMs: 10_000,
  readyTimeoutSetIn: 'config',
} as const

/**
 * A snapshot whose story timed out.
 */
const timedOut: SnapshotResult = { ...passed, status: 'broken', broken: timeoutStory }

/**
 * A snapshot that timed out on its first attempt and passed on a retry.
 */
const recovered: SnapshotResult = { ...passed, attempts: 2, flaky: true, broken: timeoutStory }

/**
 * A snapshot whose story crashed.
 */
const crashed: SnapshotResult = { ...passed, status: 'broken', broken: { reason: 'crashed', message: 'Crashed.' } }

/**
 * A run's snapshots in the `web` Storybook, each in the stories file given, with its result.
 */
function runOf(...groups: (readonly [importPath: string, count: number, result: SnapshotResult | undefined])[]) {
  const pairs = groups.flatMap(([importPath, count, result]) =>
    Array.from({ length: count }, () => ({ item: { storybook: { name: 'web' }, story: { importPath } }, result })),
  )

  return [pairs.map(({ item }) => item), pairs.map(({ result }) => result)] as const
}

describe('timeoutsHintOf', () => {
  it('names the files with the most timeouts and suggests half the workers, then a larger readyTimeout', () => {
    const [items, results] = runOf(
      ['./a.stories.tsx', 2, timedOut],
      ['./log.stories.tsx', 25, timedOut],
      ['./menu.stories.tsx', 5, timedOut],
      ['./b.stories.tsx', 1, timedOut],
      ['./c.stories.tsx', 367, passed],
    )

    expect(timeoutsHintOf(items, results, 11)).toEqual({
      kind: 'timeouts',
      timedOut: 33,
      workers: 11,
      suggestedWorkers: 5,
      files: [
        { storybook: 'web', importPath: './log.stories.tsx', timedOut: 25 },
        { storybook: 'web', importPath: './menu.stories.tsx', timedOut: 5 },
        { storybook: 'web', importPath: './a.stories.tsx', timedOut: 2 },
      ],
      message:
        '33 of 400 snapshots timed out, 25 of them in ./log.stories.tsx, 5 in ./menu.stories.tsx and 2 in ' +
        './a.stories.tsx. With 11 workers capturing at once, that usually means each page got too little of the ' +
        'machine, not that the stories are slow. Try --workers 5 first. If those files still time out, give them a ' +
        'larger readyTimeout in the meta.',
    })
  })

  it('says when one file holds them all', () => {
    const [items, results] = runOf(['./log.stories.tsx', 25, timedOut], ['./c.stories.tsx', 75, passed])

    expect(timeoutsHintOf(items, results, 4)?.message).toBe(
      '25 of 100 snapshots timed out, all of them in ./log.stories.tsx. With 4 workers capturing at once, that ' +
        'usually means each page got too little of the machine, not that the stories are slow. Try --workers 2 ' +
        'first. If that file still times out, give it a larger readyTimeout in the meta.',
    )
  })

  it('counts a first attempt that timed out and passed on a retry', () => {
    const [items, results] = runOf(['./log.stories.tsx', 3, recovered], ['./log.stories.tsx', 2, timedOut])

    expect(timeoutsHintOf(items, results, 4)).toMatchObject({ timedOut: 5 })
  })

  it('gives a hint at exactly 5 timeouts that are 3% of the run', () => {
    const [items, results] = runOf(['./a.stories.tsx', 5, timedOut], ['./b.stories.tsx', 161, passed])

    expect(timeoutsHintOf(items, results, 4)).toMatchObject({ timedOut: 5, suggestedWorkers: 2 })
  })

  it('gives none under 5 timeouts, whatever their share', () => {
    expect(timeoutsHintOf(...runOf(['./a.stories.tsx', 4, timedOut]), 4)).toBeUndefined()
  })

  it('gives none when the timeouts are under 3% of the finished snapshots', () => {
    const [items, results] = runOf(['./a.stories.tsx', 5, timedOut], ['./b.stories.tsx', 162, passed])

    expect(timeoutsHintOf(items, results, 4)).toBeUndefined()
  })

  it('gives none to a run with one worker', () => {
    expect(timeoutsHintOf(...runOf(['./a.stories.tsx', 20, timedOut]), 1)).toBeUndefined()
  })

  it("counts only timeouts, and leaves out snapshots that didn't finish", () => {
    const groups = [
      ['./a.stories.tsx', 4, timedOut],
      ['./b.stories.tsx', 10, crashed],
      ['./c.stories.tsx', 10, undefined],
    ] as const

    expect(timeoutsHintOf(...runOf(...groups), 4)).toBeUndefined()
    expect(timeoutsHintOf(...runOf(...groups, ['./a.stories.tsx', 1, timedOut]), 4)?.message).toMatch(
      /^5 of 15 snapshots timed out, all of them in \.\/a\.stories\.tsx\./,
    )
  })
})
