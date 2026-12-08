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
 * A snapshot whose story timed out.
 */
const timedOut: SnapshotResult = {
  ...passed,
  status: 'broken',
  broken: { reason: 'timeout', message: 'Not ready.', readyTimeoutMs: 10_000, readyTimeoutSetIn: 'config' },
}

/**
 * A snapshot whose story crashed.
 */
const crashed: SnapshotResult = { ...passed, status: 'broken', broken: { reason: 'crashed', message: 'Crashed.' } }

/**
 * Gives `count` copies of a result.
 */
function timesOf<Result>(count: number, result: Result): Result[] {
  return Array.from({ length: count }, () => result)
}

describe('timeoutsHintOf', () => {
  it('suggests half the workers when many snapshots timed out, with how many', () => {
    expect(timeoutsHintOf([...timesOf(73, timedOut), ...timesOf(327, passed)], 11)).toEqual({
      kind: 'timeouts',
      timedOut: 73,
      workers: 11,
      suggestedWorkers: 5,
      message:
        '73 of 400 snapshots timed out. With 11 workers capturing at once, that usually means each page got too ' +
        'little of the machine, not that the stories are slow. Try --workers 5 before raising readyTimeout.',
    })
  })

  it('gives a hint at exactly 5 timeouts that are 3% of the run', () => {
    expect(timeoutsHintOf([...timesOf(5, timedOut), ...timesOf(161, passed)], 4)).toMatchObject({
      timedOut: 5,
      suggestedWorkers: 2,
    })
  })

  it('gives none under 5 timeouts, whatever their share', () => {
    expect(timeoutsHintOf(timesOf(4, timedOut), 4)).toBeUndefined()
  })

  it('gives none when the timeouts are under 3% of the finished snapshots', () => {
    expect(timeoutsHintOf([...timesOf(5, timedOut), ...timesOf(162, passed)], 4)).toBeUndefined()
  })

  it('gives none to a run with one worker', () => {
    expect(timeoutsHintOf(timesOf(20, timedOut), 1)).toBeUndefined()
  })

  it("counts only timeouts, and leaves out snapshots that didn't finish", () => {
    const results = [...timesOf(4, timedOut), ...timesOf(10, crashed), ...timesOf(10, undefined)]

    expect(timeoutsHintOf(results, 4)).toBeUndefined()
    expect(timeoutsHintOf([...results, timedOut], 4)?.message).toMatch(/^5 of 15 snapshots timed out\./)
  })
})
