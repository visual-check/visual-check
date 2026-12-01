import { defineScene } from '@/landing/scenes/runtime/define-scene'
import { showVariant } from '@/landing/scenes/runtime/variants'
import type { CheckState, ChecksSummary } from './pull-request-steps'

/**
 * A check's row, whose `data-state` colours its glyph.
 */
const checkSelector = '[data-check]'

/**
 * The line over the checks, which stacks every version in a `data-variant` (`checksSummaries`).
 */
const headSelector = '[data-checks-head]'

/**
 * The failing shard's step summary, and each of its lines.
 */
const summarySelector = '[data-summary-box]'
const lineSelector = `${summarySelector} [data-line]`

/**
 * A part the scene hasn't shown yet: the picture hides it in place.
 */
const pending = 'data-pending'

/**
 * Puts a check in a state: its colours, and its glyph's and word's variants (`data-variants`).
 */
function setCheck(check: Element, state: CheckState) {
  check.setAttribute('data-state', state)

  for (const group of check.querySelectorAll('[data-variants]')) {
    showVariant(group, state)
  }
}

/**
 * The pull request scene (`PullRequestPage`), with prototype F's chapters and the reusable workflow's order. Checks:
 * the plan and the consistency check start together and pass, then both shards start, one passes and the other fails.
 * Step summary: the failing check is pressed, and its step summary prints line by line.
 * @public
 */
const pullRequestScene = defineScene({
  reset(stage) {
    for (const check of stage.querySelectorAll(checkSelector)) {
      setCheck(check, 'queued')
    }

    const head = stage.querySelector(headSelector)

    if (head !== null) {
      showVariant(head, 'queued' satisfies ChecksSummary)
    }

    for (const part of stage.querySelectorAll(`${summarySelector}, ${lineSelector}`)) {
      part.setAttribute(pending, '')
    }
  },
  async run(t) {
    const [plan, failing, other, consistency] = t.$$(checkSelector)
    const head = t.$(headSelector)

    if (plan === undefined || failing === undefined || other === undefined || consistency === undefined) {
      throw new Error('The pull request scene needs four checks')
    }

    function summarise(summary: ChecksSummary) {
      showVariant(head, summary)
    }

    t.chapter(0)
    await t.wait(400)
    setCheck(plan, 'running')
    setCheck(consistency, 'running')
    summarise('started')
    await t.wait(900)
    setCheck(plan, 'passed')
    summarise('planned')
    await t.wait(700)
    setCheck(consistency, 'passed')
    setCheck(failing, 'running')
    setCheck(other, 'running')
    summarise('sharding')
    await t.wait(1100)
    setCheck(other, 'passed')
    summarise('finishing')
    await t.wait(600)
    setCheck(failing, 'failed')
    summarise('failed')
    await t.wait(700)

    t.chapter(1)
    failing.setAttribute('data-pressed', '')
    await t.wait(260)
    failing.removeAttribute('data-pressed')
    t.$(summarySelector).removeAttribute(pending)

    for (const line of t.$$(lineSelector)) {
      line.removeAttribute(pending)
      await t.wait(420)
    }
  },
})

export default pullRequestScene
