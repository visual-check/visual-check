import { quietPeriod } from '../quiet-period/quiet-period.js'

/**
 * A source of a page's DOM changes: nodes added or removed, attributes changed and texts changed.
 */
export interface DomChanges {
  /**
   * Calls the listener on every DOM change from now on, until the returned function is called.
   */
  subscribe(listener: () => void): () => void
}

/**
 * How `waitForQuietDom` waits.
 *
 * @public
 */
export interface WaitForQuietDomOptions {
  /**
   * How long no DOM change must come, in milliseconds, before it resolves. 300 by default.
   */
  quietMs?: number | undefined
  /**
   * The longest it waits, in milliseconds, since an endless animation never goes quiet. 5000 by default. Reaching it
   * isn't an error.
   */
  maxMs?: number | undefined
}

/**
 * What `waitForQuietDom` observes: every node added or removed, attribute changed and text changed under the root.
 */
const observed: MutationObserverInit = { subtree: true, childList: true, attributes: true, characterData: true }

/**
 * Resolves once no DOM change has come under the page's `document.body` for `quietMs`, or at `maxMs`, whichever comes
 * first. The quiet period starts when it's called. Await it in a `wait` hook, such as `wait: () => waitForQuietDom()`,
 * so a story whose motion a script drives, such as a chart a timer or `requestAnimationFrame` grows, or content that
 * swaps in late, is captured once it settles. Reaching `maxMs` isn't an error, since an endless animation never goes
 * quiet. It needs no setup. Changes inside shadow roots and inside frames aren't seen, as `MutationObserver` doesn't
 * reach them.
 *
 * @public
 */
export async function waitForQuietDom(options: WaitForQuietDomOptions = {}): Promise<void> {
  await quietDom(domChangesOf(globalThis.document.body, globalThis.MutationObserver), options)
}

/**
 * The DOM changes under the root. Each subscription observes them with its own observer, disconnected when it ends.
 */
export function domChangesOf(root: Node, Observer: typeof MutationObserver): DomChanges {
  return {
    subscribe(listener) {
      const observer = new Observer(() => listener())

      observer.observe(root, observed)

      return () => observer.disconnect()
    },
  }
}

/**
 * Resolves once no change has come for `quietMs`, or at `maxMs`, then stops listening and clears its timers.
 */
export function quietDom(changes: DomChanges, { quietMs = 300, maxMs = 5_000 }: WaitForQuietDomOptions): Promise<void> {
  return quietPeriod(changes, () => false, quietMs, maxMs)
}
