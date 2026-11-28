import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  quietRequests,
  type RequestCounter,
  requestCounterOf,
  waitForRequests,
  watchRequests,
} from './open-requests.js'

/**
 * A fetch call the test settles by hand.
 */
interface PendingFetch {
  /**
   * Fulfills the call's promise with the response.
   */
  resolve: (response: Response) => void
  /**
   * Rejects the call's promise with the error.
   */
  reject: (error: unknown) => void
}

/**
 * A page whose fetch calls wait until the test settles them, and whose XHRs end on the test's `loadend`.
 */
interface FakeRequestPage {
  /**
   * The page's `fetch`, hooked once a counter is made.
   */
  fetch: typeof fetch
  /**
   * The page's `XMLHttpRequest`.
   */
  XMLHttpRequest: typeof XMLHttpRequest
  /**
   * The fetch calls the page's original `fetch` got, in order.
   */
  fetches: PendingFetch[]
  /**
   * The `this` and arguments each call of the original `fetch` got.
   */
  fetchCalls: { self: unknown; args: unknown[] }[]
}

/**
 * An XHR that sends nothing: the test ends it by dispatching `loadend`, and `send` throws when it's `failing`.
 */
class FakeXhr extends EventTarget {
  /**
   * Whether `send` throws.
   */
  failing = false

  /**
   * The arguments each `send` got.
   */
  sent: unknown[][] = []

  /**
   * Records the call, or throws when failing.
   */
  send(...args: unknown[]): void {
    if (this.failing) {
      throw new Error('send failed')
    }

    this.sent.push(args)
  }

  /**
   * Ends the request as the browser does, with `loadend`.
   */
  end(): void {
    this.dispatchEvent(new Event('loadend'))
  }
}

/**
 * A fake page with a fresh `fetch` and `XMLHttpRequest`.
 */
function fakeRequestPage(): FakeRequestPage {
  const fetches: PendingFetch[] = []
  const fetchCalls: { self: unknown; args: unknown[] }[] = []

  const fetch = function original(this: unknown, ...args: unknown[]): Promise<Response> {
    fetchCalls.push({ self: this, args })

    return new Promise<Response>((resolve, reject) => {
      fetches.push({ resolve, reject })
    })
  }

  class Xhr extends FakeXhr {}

  return {
    fetch: fetch as typeof globalThis.fetch,
    XMLHttpRequest: Xhr as unknown as typeof XMLHttpRequest,
    fetches,
    fetchCalls,
  }
}

/**
 * A new XHR of the fake page.
 */
function xhrOf(page: FakeRequestPage): FakeXhr {
  return new page.XMLHttpRequest() as unknown as FakeXhr
}

/**
 * Lets pending promise callbacks run.
 */
async function flushPromises(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0)
}

/**
 * A counter whose count the test sets by hand.
 */
function manualCounter(): RequestCounter & { set: (open: number) => void } {
  const listeners = new Set<() => void>()
  let open = 0

  return {
    get open() {
      return open
    },
    subscribe(listener) {
      listeners.add(listener)

      return () => listeners.delete(listener)
    },
    set(value) {
      open = value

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
})

afterEach(() => {
  vi.useRealTimers()
})

describe('requestCounterOf', () => {
  it('counts a fetch call until its promise fulfills', async () => {
    const page = fakeRequestPage()
    const counter = requestCounterOf(page)
    const response = new Response('ok')

    const result = page.fetch('/data')

    expect(counter.open).toBe(1)

    page.fetches[0]?.resolve(response)

    await expect(result).resolves.toBe(response)
    expect(counter.open).toBe(0)
  })

  it('counts a fetch call until its promise rejects, and passes the error through', async () => {
    const page = fakeRequestPage()
    const counter = requestCounterOf(page)
    const error = new TypeError('Failed to fetch')

    const result = page.fetch('/data')

    page.fetches[0]?.reject(error)

    await expect(result).rejects.toBe(error)
    expect(counter.open).toBe(0)
  })

  it('passes this and the arguments to the original fetch', () => {
    const page = fakeRequestPage()
    const init = { method: 'POST' }

    requestCounterOf(page)
    page.fetch('/data', init)

    expect(page.fetchCalls).toHaveLength(1)
    expect(page.fetchCalls[0]?.self).toBe(page)
    expect(page.fetchCalls[0]?.args).toEqual(['/data', init])
  })

  it('counts nothing for a fetch that throws at once, and rethrows', () => {
    const error = new TypeError('Illegal invocation')
    const page: { fetch: typeof fetch } = {
      fetch: () => {
        throw error
      },
    }
    const counter = requestCounterOf(page)

    expect(() => page.fetch('/data')).toThrow(error)
    expect(counter.open).toBe(0)
  })

  it('counts an XHR from send until its loadend, once', () => {
    const page = fakeRequestPage()
    const counter = requestCounterOf(page)
    const xhr = xhrOf(page)

    xhr.send('body')

    expect(xhr.sent).toEqual([['body']])
    expect(counter.open).toBe(1)

    xhr.end()
    xhr.end()

    expect(counter.open).toBe(0)
  })

  it('counts nothing for an XHR whose send throws, and rethrows', () => {
    const page = fakeRequestPage()
    const counter = requestCounterOf(page)
    const xhr = xhrOf(page)

    xhr.failing = true

    expect(() => xhr.send()).toThrow('send failed')
    expect(counter.open).toBe(0)

    xhr.end()

    expect(counter.open).toBe(0)
  })

  it('counts fetch and XHR calls together', async () => {
    const page = fakeRequestPage()
    const counter = requestCounterOf(page)
    const xhr = xhrOf(page)

    const result = page.fetch('/a')
    xhr.send()

    expect(counter.open).toBe(2)

    xhr.end()
    page.fetches[0]?.resolve(new Response('ok'))
    await result

    expect(counter.open).toBe(0)
  })

  it('tells each listener of every change until it unsubscribes', () => {
    const page = fakeRequestPage()
    const counter = requestCounterOf(page)
    const xhr = xhrOf(page)
    const seen: number[] = []
    const unsubscribe = counter.subscribe(() => seen.push(counter.open))

    xhr.send()
    xhr.end()
    unsubscribe()
    xhrOf(page).send()

    expect(seen).toEqual([1, 0])
  })

  it('skips a page without fetch or XMLHttpRequest', () => {
    const counter = requestCounterOf({})

    expect(counter.open).toBe(0)
  })
})

describe('quietRequests', () => {
  it('resolves after quietMs when no request is open', async () => {
    const isSettled = settledFlagOf(quietRequests(manualCounter(), { quietMs: 500 }))

    await vi.advanceTimersByTimeAsync(499)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('waits while a request is open, then quietMs after the last one ends', async () => {
    const counter = manualCounter()

    counter.set(1)

    const isSettled = settledFlagOf(quietRequests(counter, { quietMs: 500 }))

    await vi.advanceTimersByTimeAsync(1_000)
    expect(isSettled()).toBe(false)

    counter.set(0)
    await vi.advanceTimersByTimeAsync(499)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('starts the quiet period again when a request opens within it', async () => {
    const counter = manualCounter()
    const isSettled = settledFlagOf(quietRequests(counter, { quietMs: 500 }))

    await vi.advanceTimersByTimeAsync(400)
    counter.set(1)
    counter.set(0)

    await vi.advanceTimersByTimeAsync(400)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(100)
    expect(isSettled()).toBe(true)
  })

  it('resolves at maxMs while a request stays open', async () => {
    const counter = manualCounter()

    counter.set(1)

    const isSettled = settledFlagOf(quietRequests(counter, { maxMs: 2_000 }))

    await vi.advanceTimersByTimeAsync(1_999)
    expect(isSettled()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(isSettled()).toBe(true)
  })

  it('defaults to 500 ms quiet and 5 s at most', async () => {
    const quiet = settledFlagOf(quietRequests(manualCounter(), {}))
    const busy = manualCounter()

    busy.set(1)

    const capped = settledFlagOf(quietRequests(busy, {}))

    await vi.advanceTimersByTimeAsync(500)
    expect(quiet()).toBe(true)

    await vi.advanceTimersByTimeAsync(4_499)
    expect(capped()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(capped()).toBe(true)
  })

  it('stops listening once it resolves', async () => {
    const counter = manualCounter()
    const subscribe = vi.spyOn(counter, 'subscribe')

    await Promise.all([quietRequests(counter, { quietMs: 0 }), flushPromises()])

    const unsubscribe = subscribe.mock.results[0]?.value as () => boolean

    expect(unsubscribe()).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('waitForRequests', () => {
  it('rejects before watchRequests is called', async () => {
    await expect(waitForRequests()).rejects.toThrow(
      'visual-check: waitForRequests needs watchRequests() called in the preview, as it loads.',
    )
  })

  it("waits for the page's requests once watchRequests is called, however often", async () => {
    const page = fakeRequestPage()

    vi.stubGlobal('fetch', page.fetch)

    try {
      watchRequests()
      watchRequests()

      const response = globalThis.fetch('/data')
      const isSettled = settledFlagOf(waitForRequests({ quietMs: 100 }))

      await vi.advanceTimersByTimeAsync(1_000)
      expect(isSettled()).toBe(false)

      page.fetches[0]?.resolve(new Response('ok'))
      await response
      await vi.advanceTimersByTimeAsync(100)

      expect(page.fetches).toHaveLength(1)
      expect(isSettled()).toBe(true)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
