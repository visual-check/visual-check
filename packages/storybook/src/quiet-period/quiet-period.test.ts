import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { quietPeriod } from './quiet-period.js'

/**
 * A source whose changes and busy state the test sets by hand, counting its listeners.
 */
function manualSource(): {
  busy: boolean
  readonly listeners: number
  subscribe: (listener: () => void) => () => void
  change: () => void
} {
  const listeners = new Set<() => void>()

  return {
    busy: false,
    get listeners() {
      return listeners.size
    },
    subscribe(listener) {
      listeners.add(listener)

      return () => listeners.delete(listener)
    },
    change() {
      for (const listener of listeners) {
        listener()
      }
    },
  }
}

/**
 * Whether the promise has settled, checked after pending callbacks run.
 */
function settledFlagOf(promise: Promise<unknown>): () => boolean {
  let settled = false

  promise.then(() => {
    settled = true
  })

  return () => settled
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('quietPeriod', () => {
  it('resolves quietMs after the last change while not busy', async () => {
    const source = manualSource()
    const isSettled = settledFlagOf(quietPeriod(source, () => source.busy, 300, 5_000))

    await vi.advanceTimersByTimeAsync(200)
    source.change()
    await vi.advanceTimersByTimeAsync(299)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('holds the quiet period while busy, and resolves at maxMs', async () => {
    const source = manualSource()

    source.busy = true

    const isSettled = settledFlagOf(quietPeriod(source, () => source.busy, 300, 2_000))

    await vi.advanceTimersByTimeAsync(1_999)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('stops listening and clears its timers once it resolves', async () => {
    const source = manualSource()
    const done = quietPeriod(source, () => source.busy, 300, 5_000)

    await vi.advanceTimersByTimeAsync(300)
    await done

    expect(source.listeners).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
  })
})
