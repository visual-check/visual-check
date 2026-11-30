/**
 * A check's states on GitHub's Checks tab, in the order a run goes through them. The pull request's picture renders
 * each check's glyph and word for every state, stacked (`showVariant`), with its end state's current, and colours the
 * glyph by the row's `data-state`; the scene moves each check through the others.
 * @public
 */
export const checkStates = ['queued', 'running', 'passed', 'failed'] as const

/**
 * One of a check's states.
 * @public
 */
export type CheckState = (typeof checkStates)[number]

/**
 * The line over the checks, in the order the scene shows it, as the reusable workflow runs: all four queued, the plan
 * and the consistency check started, the plan done, the consistency check done and both shards started, one shard
 * done, then the other failed. The picture renders each, stacked (`showVariant`), so the box never resizes.
 * @public
 */
export const checksSummaries = ['queued', 'started', 'planned', 'sharding', 'finishing', 'failed'] as const

/**
 * One of the lines over the checks.
 * @public
 */
export type ChecksSummary = (typeof checksSummaries)[number]
