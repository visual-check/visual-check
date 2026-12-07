import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type DomChanges, domChangesOf, quietDom, waitForQuietDom } from './dom-changes.js'

/**
 * A `MutationObserver` that observes nothing: the test reports a change by hand through `change`.
 */
class FakeMutationObserver {
  /**
   * Every observer made, in order.
   */
  static made: FakeMutationObserver[] = []

  /**
   * The node and options each `observe` got.
   */
  observed: { target: Node; options: MutationObserverInit | undefined }[] = []

  /**
   * Whether `disconnect` was called.
   */
  disconnected = false

  /**
   * The callback the observer was made with.
   */
  readonly callback: MutationCallback

  /**
   * Keeps the callback and records the observer.
   */
  constructor(callback: MutationCallback) {
    this.callback = callback
    FakeMutationObserver.made.push(this)
  }

  /**
   * Records the node and options.
   */
  observe(target: Node, options?: MutationObserverInit): void {
    this.observed.push({ target, options })
  }

  /**
   * Stops reporting changes.
   */
  disconnect(): void {
    this.disconnected = true
  }

  /**
   * Reports one change to the callback, as the browser does, unless disconnected.
   */
  change(): void {
    if (!this.disconnected) {
      this.callback([], this as unknown as MutationObserver)
    }
  }
}

/**
 * The fake `MutationObserver` as the constructor type the adapter takes.
 */
const fakeObserver = FakeMutationObserver as unknown as typeof MutationObserver

/**
 * A source of DOM changes the test reports by hand, counting its listeners.
 */
function manualChanges(): DomChanges & { change: () => void; readonly listeners: number } {
  const listeners = new Set<() => void>()

  return {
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

  promise.then(
    () => {
      settled = true
    },
    () => {
      settled = true
    },
  )

  return () => settled
}

beforeEach(() => {
  vi.useFakeTimers()
  FakeMutationObserver.made = []
})

afterEach(() => {
  vi.useRealTimers()
})

describe('domChangesOf', () => {
  it('observes the whole subtree of the root for nodes, attributes and text once subscribed', () => {
    const root = {} as Node
    const changes = domChangesOf(root, fakeObserver)

    expect(FakeMutationObserver.made).toHaveLength(0)

    changes.subscribe(() => undefined)

    expect(FakeMutationObserver.made[0]?.observed).toEqual([
      { target: root, options: { subtree: true, childList: true, attributes: true, characterData: true } },
    ])
  })

  it('tells the listener of every change until it unsubscribes, then disconnects', () => {
    const changes = domChangesOf({} as Node, fakeObserver)
    const listener = vi.fn()
    const unsubscribe = changes.subscribe(listener)
    const observer = FakeMutationObserver.made[0]

    observer?.change()
    observer?.change()
    unsubscribe()
    observer?.change()

    expect(listener).toHaveBeenCalledTimes(2)
    expect(observer?.disconnected).toBe(true)
  })
})

describe('quietDom', () => {
  it('resolves after quietMs when nothing changes', async () => {
    const isSettled = settledFlagOf(quietDom(manualChanges(), { quietMs: 300 }))

    await vi.advanceTimersByTimeAsync(299)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('starts the quiet period again on a change within it', async () => {
    const changes = manualChanges()
    const isSettled = settledFlagOf(quietDom(changes, { quietMs: 300 }))

    await vi.advanceTimersByTimeAsync(200)
    changes.change()

    await vi.advanceTimersByTimeAsync(299)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('resolves at maxMs while changes keep coming', async () => {
    const changes = manualChanges()
    const isSettled = settledFlagOf(quietDom(changes, { quietMs: 300, maxMs: 2_000 }))

    for (let elapsed = 0; elapsed < 1_900; elapsed += 100) {
      await vi.advanceTimersByTimeAsync(100)
      changes.change()
    }

    await vi.advanceTimersByTimeAsync(99)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('defaults to 300 ms quiet and 5 s at most', async () => {
    const quiet = settledFlagOf(quietDom(manualChanges(), {}))
    const busy = manualChanges()
    const capped = settledFlagOf(quietDom(busy, {}))

    await vi.advanceTimersByTimeAsync(200)
    busy.change()
    await vi.advanceTimersByTimeAsync(100)
    expect(quiet()).toBe(true)

    for (let elapsed = 300; elapsed < 4_900; elapsed += 100) {
      busy.change()
      await vi.advanceTimersByTimeAsync(100)
    }

    busy.change()
    await vi.advanceTimersByTimeAsync(99)
    expect(capped()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(capped()).toBe(true)
  })

  it('stops listening and clears its timers once it resolves', async () => {
    const changes = manualChanges()
    const done = quietDom(changes, { quietMs: 300 })

    await vi.advanceTimersByTimeAsync(300)
    await done

    expect(changes.listeners).toBe(0)
    expect(vi.getTimerCount()).toBe(0)

    changes.change()

    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('waitForQuietDom', () => {
  it("waits for the page's body to go quiet, then disconnects", async () => {
    const body = {} as HTMLElement

    vi.stubGlobal('document', { body })
    vi.stubGlobal('MutationObserver', FakeMutationObserver)

    try {
      const isSettled = settledFlagOf(waitForQuietDom({ quietMs: 100 }))
      const observer = FakeMutationObserver.made[0]

      expect(observer?.observed[0]?.target).toBe(body)

      await vi.advanceTimersByTimeAsync(50)
      observer?.change()
      await vi.advanceTimersByTimeAsync(99)
      expect(isSettled()).toBe(false)

      await vi.advanceTimersByTimeAsync(1)
      expect(isSettled()).toBe(true)
      expect(observer?.disconnected).toBe(true)
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
