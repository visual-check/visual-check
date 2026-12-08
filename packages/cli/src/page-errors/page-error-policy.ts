import { isRegExp } from 'node:util/types'
import type { ExpectedPageError, PageErrorCheck } from '../config/define-config.js'
import type { ResolvedConfig } from '../config/resolve-config.js'
import type { StoryOptions } from '../config/story-options.js'

/**
 * How a snapshot checks its page errors, from the config and its story's options. Every snapshot of a story, its modes
 * included, has the same one.
 *
 * @public
 */
export interface PageErrorPolicy {
  /**
   * What a page error that isn't expected does: `'fail'` lists it and fails `test`, `'warn'` lists it without failing,
   * and `'off'` doesn't check page errors. The story's `pageErrors`, or the config's when the story sets none.
   */
  check: PageErrorCheck
  /**
   * The pattern of every expected page error of the snapshot: the config's `expectedPageErrors`, then the story's. A
   * string matches a page error whose text contains it, and a regular expression one whose text it matches.
   */
  expected: readonly (string | RegExp)[]
  /**
   * The patterns of the story's own expected page errors that can go stale, when they match none of the snapshot's
   * page errors: every entry of the story's but an intermittent one, which the story raises only some of the time. The
   * config's never go stale, since they apply to every story and most stories raise none of them. After Storybook
   * merges the parameters, the story's own include those its meta or `preview` set, since they can't be told apart.
   */
  storyExpected: readonly (string | RegExp)[]
}

/**
 * Gives the page error policy of a story's snapshots: the story's `pageErrors`, or the config's, and the config's
 * expected page errors, then the story's.
 *
 * @public
 */
export function pageErrorPolicyOf(
  config: Pick<ResolvedConfig, 'pageErrors' | 'expectedPageErrors'>,
  options: Pick<StoryOptions, 'pageErrors' | 'expectedPageErrors'>,
): PageErrorPolicy {
  const story = options.expectedPageErrors ?? []

  return {
    check: options.pageErrors ?? config.pageErrors,
    expected: [...config.expectedPageErrors, ...story].map(patternOf),
    storyExpected: story.filter((entry) => !isIntermittent(entry)).map(patternOf),
  }
}

/**
 * Gives what an expected page error matches: the entry itself, or an object's `match`. A regular expression may come
 * from another realm, so `isRegExp` tells it apart.
 */
function patternOf(entry: ExpectedPageError): string | RegExp {
  return typeof entry === 'string' || isRegExp(entry) ? entry : entry.match
}

/**
 * Whether an expected page error is one the story raises only some of the time, which never goes stale.
 */
function isIntermittent(entry: ExpectedPageError): boolean {
  return typeof entry !== 'string' && !isRegExp(entry) && entry.intermittent === true
}
