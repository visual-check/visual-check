// @vitest-environment happy-dom

import { commandFor } from '@visual-check/design-system/package-manager'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sampleRun, stageWith, stateOf } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import agentScene from '@/landing/scenes/agent-chat/agent-scene'
import { createSceneController, type SceneSnapshot } from '@/landing/scenes/runtime/scene'
import { AgentChat } from './agent-chat'

const markup = renderToStaticMarkup(
  <AgentChat
    run={sampleRun}
    storybook={{ name: 'web', url: 'http://127.0.0.1:6006' }}
    change={{ file: 'src/button/Button.css', padding: { before: [10, 16], after: [8, 20] } }}
  />,
)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/**
 * Each step's text, with its whitespace collapsed, in order.
 */
const steps = (stage: HTMLElement) =>
  [...stage.querySelectorAll('[data-step]')].map((step) => step.textContent?.replace(/\s+/g, ' ').trim())

/**
 * What the reader asks the agent for.
 */
const request = 'Make the buttons a bit wider and a little shorter.'

/**
 * What the field holds.
 */
const field = (stage: HTMLElement) => stage.querySelector('[data-field]')?.textContent

describe('the agent scene on the chat the server renders', () => {
  it("renders the end state: the request, the edit, the runner's lines and the report, with an empty field", () => {
    const stage = stageWith(markup)
    const [, , , , , , report] = steps(stage)

    expect(steps(stage).slice(0, 6)).toEqual([
      `You ${request}`,
      "Agent I'll change the padding in Button.css.",
      'Edit src/button/Button.css− padding: 10px 16px;+ padding: 8px 20px;',
      'Run node .agents/skills/visual-check/scripts/run.mjs testReused Storybook web, which was already running at http://127.0.0.1:6006.exit 1',
      'Reused Storybook web, which was already running at http://127.0.0.1:6006.',
      'exit 1',
    ])
    expect(report).toContain('visual-check ran on 108 affected snapshots: 106 passed and 2 changed.')
    expect(report).toContain(
      'components-button--default (no mode): 312 pixels changed. Diff: .visual-check/report/images/web/components-button--default.diff.png',
    )
    expect(report).toContain(
      'components-modal--default (mobile): 1,904 pixels changed. Diff: …/components-modal--default.mobile.diff.png',
    )
    expect(report).toContain('I reused Storybook web at http://127.0.0.1:6006.')
    expect(stage.querySelector('[data-pm-variant="pnpm"]')?.textContent).toBe(commandFor('pnpm', 'update'))
    expect(field(stage)).toBe('')
    expect(stage.querySelector('[data-pending]')).toBeNull()
  })

  it('resets to the start state: every step waiting to show, and the field empty', () => {
    const stage = stageWith(markup)

    agentScene.reset(stage)

    expect([...stage.querySelectorAll('[data-step]')].every((step) => step.hasAttribute('data-pending'))).toBe(true)
    expect(field(stage)).toBe('')
  })

  it('types the request into the field, then sends it and shows the steps in turn', async () => {
    const stage = stageWith(markup)
    const controller = createSceneController(stage, agentScene, () => {})
    const shown = () => stage.querySelectorAll('[data-step]:not([data-pending])').length

    controller.play()
    // The pause, then about 20 characters at 48 a second.
    await vi.advanceTimersByTimeAsync(300 + 20 * (1000 / 48))

    const typed = field(stage) ?? ''

    expect(typed.length).toBeGreaterThan(15)
    expect(request.startsWith(typed) && typed !== request).toBe(true)
    expect(shown()).toBe(0)

    await vi.advanceTimersByTimeAsync((request.length - 15) * (1000 / 48) + 250)

    expect(field(stage)).toBe('')
    expect(shown()).toBe(1)

    await vi.advanceTimersByTimeAsync(600 + 500)

    expect(shown()).toBe(3)
  })

  it("plays from the start state to exactly the server's end state, in one chapter", async () => {
    const stage = stageWith(markup)
    const end = stateOf(stage)
    const snapshots: SceneSnapshot[] = []
    const controller = createSceneController(stage, agentScene, (snapshot) => snapshots.push(snapshot))

    controller.play()
    await vi.runAllTimersAsync()

    expect(stateOf(stage)).toBe(end)
    expect(snapshots.at(-1)).toEqual({ playback: 'ended', chapter: 0, played: true, rewound: false })
  })
})
