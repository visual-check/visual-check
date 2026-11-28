/**
 * What counting open requests reaches in a page: the `fetch` it wraps and the `XMLHttpRequest` whose `send` it hooks.
 * Either may be missing, and is then skipped.
 */
export interface RequestGlobals {
  /**
   * The page's `fetch`, replaced by one that counts each call until its promise settles.
   */
  fetch?: typeof fetch | undefined
  /**
   * Whose `send` is hooked to count each request until its `loadend`.
   */
  XMLHttpRequest?: typeof XMLHttpRequest | undefined
}

/**
 * A page's open `fetch` and XHR calls, counted from when the counter was made.
 */
export interface RequestCounter {
  /**
   * How many are open now.
   */
  readonly open: number
  /**
   * Calls the listener on every change of the count, until the returned function is called.
   */
  subscribe(listener: () => void): () => void
}

/**
 * How `waitForRequests` waits.
 *
 * @public
 */
export interface WaitForRequestsOptions {
  /**
   * How long no request must be open, in milliseconds, before it resolves. 500 by default.
   */
  quietMs?: number | undefined
  /**
   * The longest it waits, in milliseconds, since a mock that never answers never goes quiet. 5000 by default. Reaching
   * it isn't an error.
   */
  maxMs?: number | undefined
}

/**
 * Counts one request in, and gives the idempotent function that counts it out.
 */
type StartRequest = () => () => void

/**
 * The counter of this realm's page, made by the first `watchRequests`.
 */
let realmCounter: RequestCounter | undefined

/**
 * Starts counting the page's open `fetch` and XHR calls, for `waitForRequests`. Call it once in `preview`, as it loads,
 * so requests a story starts on its first render count too: a `wait` hook alone can't see requests already open when
 * it starts. Calling it again does nothing. The page's calls behave as before, with the same arguments, results and
 * errors.
 *
 * @public
 */
export function watchRequests(): void {
  realmCounter ??= requestCounterOf(globalThis)
}

/**
 * Resolves once no `fetch` or XHR call has been open for `quietMs`, or at `maxMs`, whichever comes first. Await it in a
 * `wait` hook, such as `wait: () => waitForRequests()`, so a story that loads its data through mocked requests after it
 * renders is captured with that data. Reaching `maxMs` isn't an error, since a mock that never answers never goes
 * quiet. Only requests started after `watchRequests` count.
 *
 * @throws When `watchRequests` wasn't called first.
 * @public
 */
export async function waitForRequests(options: WaitForRequestsOptions = {}): Promise<void> {
  if (realmCounter === undefined) {
    throw new Error('visual-check: waitForRequests needs watchRequests() called in the preview, as it loads.')
  }

  await quietRequests(realmCounter, options)
}

/**
 * A counter of the page's open requests. Making it hooks the page's `fetch` and `XMLHttpRequest`.
 */
export function requestCounterOf(page: RequestGlobals): RequestCounter {
  const listeners = new Set<() => void>()
  let open = 0

  const change = (by: number): void => {
    open += by

    for (const listener of listeners) {
      listener()
    }
  }

  const start: StartRequest = () => {
    let ended = false

    change(1)

    return () => {
      if (!ended) {
        ended = true
        change(-1)
      }
    }
  }

  hookFetch(page, start)
  hookXhr(page, start)

  return {
    get open() {
      return open
    },
    subscribe(listener) {
      listeners.add(listener)

      return () => listeners.delete(listener)
    },
  }
}

/**
 * Resolves once the counter has had no open request for `quietMs`, or at `maxMs`.
 */
export function quietRequests(
  counter: RequestCounter,
  { quietMs = 500, maxMs = 5_000 }: WaitForRequestsOptions,
): Promise<void> {
  return new Promise((resolve) => {
    let quietTimer: ReturnType<typeof setTimeout> | undefined

    const finish = (): void => {
      clearTimeout(quietTimer)
      clearTimeout(maxTimer)
      unsubscribe()
      resolve()
    }

    const restart = (): void => {
      clearTimeout(quietTimer)
      quietTimer = counter.open === 0 ? setTimeout(finish, quietMs) : undefined
    }

    const maxTimer = setTimeout(finish, maxMs)
    const unsubscribe = counter.subscribe(restart)

    restart()
  })
}

/**
 * Replaces the page's `fetch` with one that counts each call until its promise settles, and passes `this`, the
 * arguments, the response and any error through.
 */
function hookFetch(page: RequestGlobals, start: StartRequest): void {
  const previous = page.fetch

  if (typeof previous !== 'function') {
    return
  }

  page.fetch = function counted(this: unknown, ...args: Parameters<typeof fetch>): Promise<Response> {
    const end = start()
    let response: Promise<Response>

    try {
      response = previous.apply(this, args)
    } catch (error) {
      end()
      throw error
    }

    return Promise.resolve(response).finally(end)
  }
}

/**
 * Wraps `XMLHttpRequest.prototype.send` so each request counts until its `loadend`, and passes `this`, the arguments
 * and any error through.
 */
function hookXhr(page: RequestGlobals, start: StartRequest): void {
  const prototype = page.XMLHttpRequest?.prototype
  const previous = prototype?.send

  if (prototype === undefined || typeof previous !== 'function') {
    return
  }

  prototype.send = function counted(this: XMLHttpRequest, ...args: Parameters<XMLHttpRequest['send']>): void {
    const end = start()

    this.addEventListener('loadend', end, { once: true })

    try {
      previous.apply(this, args)
    } catch (error) {
      this.removeEventListener('loadend', end)
      end()
      throw error
    }
  }
}
