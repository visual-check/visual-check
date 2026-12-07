/**
 * Something whose changes a quiet period waits out.
 *
 * @public
 */
export interface QuietSource {
  /**
   * Calls the listener on every change from now on, until the returned function is called.
   */
  subscribe(listener: () => void): () => void
}

/**
 * Resolves once the source hasn't changed for `quietMs` while not busy, or at `maxMs`, whichever comes first, then
 * stops listening and clears its timers. The quiet period starts when it's called, and again on every change.
 *
 * @public
 */
export function quietPeriod(source: QuietSource, isBusy: () => boolean, quietMs: number, maxMs: number): Promise<void> {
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
      quietTimer = isBusy() ? undefined : setTimeout(finish, quietMs)
    }

    const maxTimer = setTimeout(finish, maxMs)
    const unsubscribe = source.subscribe(restart)

    restart()
  })
}
