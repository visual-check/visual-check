// @vitest-environment happy-dom

import { commandFor } from '@visual-check/design-system/package-manager'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sampleRun, stageWith, stateOf } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import terminalScene from '@/landing/scenes/check-terminal/terminal-scene'
import { createSceneController, type SceneSnapshot } from '@/landing/scenes/runtime/scene'
import { CheckTerminal } from './check-terminal'

const markup = renderToStaticMarkup(<CheckTerminal run={sampleRun} />)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const lines = (stage: HTMLElement) => [...stage.querySelectorAll('[data-line]')].map((line) => line.textContent)

describe('the terminal scene on the terminal the server renders', () => {
  it("renders the end state: the command in every package manager, the run's lines and no spinner", () => {
    const stage = stageWith(markup)

    expect(stage.querySelector('[data-pm-variant="pnpm"]')?.textContent).toBe(commandFor('pnpm', 'check'))
    expect(lines(stage)).toEqual([
      'visual-check 1.2.3 · test · 108 snapshots · 4 workers',
      '✗ web  components-button--default  differs: 312 differ, 20 allowed',
      '✗ web  components-modal--default  mobile  differs: 1904 differ, 80 allowed (20 at scale 2)',
      '── 2 failures ──',
      'web  components-button--default',
      '  differs: 312 differ, 20 allowed',
      '  diff: .visual-check/report/images/web/components-button--default.diff.png',
      'web  components-modal--default  mobile',
      '  differs: 1904 differ, 80 allowed (20 at scale 2)',
      '  diff: .visual-check/report/images/web/components-modal--default.mobile.diff.png',
      '106 passed · 2 differs · 11.4s',
      'Report: .visual-check/report/report.json',
    ])
    expect(stage.querySelector('[data-pending], [data-spinning]')).toBeNull()
  })

  it('resets to the start state: an empty command, and every line waiting to print', () => {
    const stage = stageWith(markup)

    terminalScene.reset(stage)

    expect([...stage.querySelectorAll('[data-pm-variant]')].map((form) => form.textContent)).toEqual(['', '', '', ''])
    expect([...stage.querySelectorAll('[data-line]')].every((line) => line.hasAttribute('data-pending'))).toBe(true)
    expect(stage.querySelector('[data-spinner]')?.getAttribute('data-printed')).toBe('0')
  })

  it("prints the failures above the spinner while it counts, and the end block after it's gone", async () => {
    const stage = stageWith(markup)
    const controller = createSceneController(stage, terminalScene, () => {})
    const spinner = () => stage.querySelector('[data-spinner]')

    controller.play()
    // The command, typed, and the pause after it: the header is out and the spinner turns.
    await vi.advanceTimersByTimeAsync(1500)

    expect(spinner()?.hasAttribute('data-spinning')).toBe(true)
    expect(spinner()?.textContent).toMatch(/^\S \d+\/108 snapshots · 4 workers · \d+\.\ds$/)
    expect(stage.querySelectorAll('[data-failure][data-pending]')).toHaveLength(2)

    // At 30 snapshots, the first failure prints and pushes the spinner down a line.
    await vi.advanceTimersByTimeAsync(400)

    expect(spinner()?.getAttribute('data-printed')).toBe('1')
    expect(stage.querySelectorAll('[data-failure][data-pending]')).toHaveLength(1)
  })

  it("plays from the start state to exactly the server's end state, in one chapter", async () => {
    const stage = stageWith(markup)
    const end = stateOf(stage)
    const snapshots: SceneSnapshot[] = []
    const controller = createSceneController(stage, terminalScene, (snapshot) => snapshots.push(snapshot))

    controller.play()
    await vi.runAllTimersAsync()

    expect(stateOf(stage)).toBe(end)
    expect(snapshots.at(-1)).toEqual({ playback: 'ended', chapter: 0, played: true, rewound: false })
  })
})
