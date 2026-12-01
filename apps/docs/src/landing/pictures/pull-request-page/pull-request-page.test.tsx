// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sampleRun, stageWith, stateOf } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import pullRequestScene from '@/landing/scenes/pull-request-page/pull-request-scene'
import { createSceneController, type SceneSnapshot } from '@/landing/scenes/runtime/scene'
import { PullRequestPage } from './pull-request-page'

const markup = renderToStaticMarkup(<PullRequestPage run={sampleRun} />)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/**
 * The text of a part's current variant.
 */
const current = (part: Element | null) => part?.querySelector(':scope > [data-current]')?.textContent?.trim()

/**
 * Each check's name, state, glyph and word, in order.
 */
const checks = (stage: HTMLElement) =>
  [...stage.querySelectorAll('[data-check]')].map((check) => {
    const [glyph, word] = check.querySelectorAll('[data-variants]')

    return `${check.querySelector(':scope > span:not([data-variants])')?.textContent}: ${check.getAttribute('data-state')} ${current(glyph ?? null)} ${current(word ?? null)}`
  })

/**
 * The line over the checks that shows.
 */
const head = (stage: HTMLElement) => current(stage.querySelector('[data-checks-head]'))?.replace(/\s+/g, ' ')

describe('the pull request scene on the page the server renders', () => {
  it('renders the end state: the first shard failing, and its step summary with the CLI version', () => {
    const stage = stageWith(markup)

    expect(checks(stage)).toEqual([
      'visual / Plan: passed ✓ Successful',
      'visual / Shard 1 of 2: failed ✕ Failing',
      'visual / Shard 2 of 2: passed ✓ Successful',
      'visual / Consistency check: passed ✓ Successful',
    ])
    expect(head(stage)).toBe('✕ Some checks were not successful 1 failing and 3 successful checks')
    expect(stage.querySelector('[data-summary-box] [data-line]')?.textContent).toBe(
      'visual-check 1.2.3 · test · shard 1/2',
    )
    expect([...stage.querySelectorAll('td')].map((cell) => cell.textContent)).toContain('312 differ, 20 allowed')
    expect(stage.querySelector('[data-pending]')).toBeNull()
  })

  it('resets to the start state: every check queued, and the step summary waiting to print', () => {
    const stage = stageWith(markup)

    pullRequestScene.reset(stage)

    expect(checks(stage).map((check) => check.split(': ')[1])).toEqual(Array(4).fill('queued ○ Queued'))
    expect(head(stage)).toBe("○ Some checks haven't completed yet 4 queued checks")
    expect(stage.querySelectorAll('[data-pending]')).toHaveLength(6)
  })

  it('runs the checks in the reusable workflow’s order, with counts that match every step', async () => {
    const stage = stageWith(markup)
    const controller = createSceneController(stage, pullRequestScene, () => {})
    const states = () => checks(stage).map((check) => check.split(': ')[1]?.split(' ')[0])
    const seen: string[] = []

    controller.play()

    for (const ms of [500, 900, 700, 1100, 600]) {
      await vi.advanceTimersByTimeAsync(ms)
      seen.push(`${states().join(' ')} | ${head(stage)}`)
    }

    // Plan, shard 1, shard 2, consistency check: the shards start only once the plan and the consistency check pass.
    expect(seen).toEqual([
      "running queued queued running | ◌ Some checks haven't completed yet 2 in progress and 2 queued checks",
      "passed queued queued running | ◌ Some checks haven't completed yet 1 in progress, 2 queued, and 1 successful check",
      "passed running running passed | ◌ Some checks haven't completed yet 2 in progress and 2 successful checks",
      "passed running passed passed | ◌ Some checks haven't completed yet 1 in progress and 3 successful checks",
      'passed failed passed passed | ✕ Some checks were not successful 1 failing and 3 successful checks',
    ])
  })

  it("plays from the start state to exactly the server's end state, in F's two chapters", async () => {
    const stage = stageWith(markup)
    const end = stateOf(stage)
    const chapters: number[] = []
    const controller = createSceneController(stage, pullRequestScene, (snapshot: SceneSnapshot) => {
      if (chapters.at(-1) !== snapshot.chapter) {
        chapters.push(snapshot.chapter)
      }
    })

    controller.play()
    await vi.runAllTimersAsync()

    expect(stateOf(stage)).toBe(end)
    expect(chapters).toEqual([-1, 0, 1])
  })
})
