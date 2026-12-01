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
    expect(lines(stage).slice(1)).toEqual([
      'visual-check 1.2.3 · test · 82 snapshots · 11 workers',
      '✗ design-system  components-button--default  dark  differs: 1338 differ, 20 allowed',
      '✗ design-system  components-button--default  differs: 1358 differ, 20 allowed',
      '── 2 failures ──',
      'design-system  components-button--default',
      '  differs: 1358 differ, 20 allowed',
      '  diff: .visual-check/report/images/design-system/components-button--default.diff.png',
      'design-system  components-button--default  dark',
      '  differs: 1338 differ, 20 allowed',
      '  diff: .visual-check/report/images/design-system/components-button--default.dark.diff.png',
      '80 passed · 2 differs · 8.9s',
      'Report: .visual-check/report/report.json',
    ])
    expect(stage.querySelector('[data-pending], [data-spinning]')).toBeNull()
  })

  it("shows the screen's rows of the output, at most, and when the run printed each failure", () => {
    const stage = stageWith(markup)

    expect(stage.querySelector('[data-screen]')?.getAttribute('data-rows')).toBe('13')
    expect(stage.querySelector('[data-spinner]')?.getAttribute('data-printed-at')).toBe('5 6')
    expect(
      stageWith(renderToStaticMarkup(<CheckTerminal run={sampleRun} rows={8} />))
        .querySelector('[data-screen]')
        ?.getAttribute('data-rows'),
    ).toBe('8')
  })

  it('resets to the start state: an empty command, and every line after it waiting to print', () => {
    const stage = stageWith(markup)

    terminalScene.reset(stage)

    expect([...stage.querySelectorAll('[data-pm-variant]')].map((form) => form.textContent)).toEqual(['', '', '', ''])
    expect([...stage.querySelectorAll('[data-line]')].slice(1).every((line) => line.hasAttribute('data-pending'))).toBe(
      true,
    )
    expect(stage.querySelector('[data-line]')?.hasAttribute('data-pending')).toBe(false)
  })

  it("prints the failures above the spinner while it counts, and the end block after it's gone", async () => {
    const stage = stageWith(markup)
    const controller = createSceneController(stage, terminalScene, () => {})
    const spinner = () => stage.querySelector('[data-spinner]')

    controller.play()
    // The command, typed, and the pause after it: the header is out and the spinner turns.
    await vi.advanceTimersByTimeAsync(1500)

    expect(spinner()?.hasAttribute('data-spinning')).toBe(true)
    expect(spinner()?.textContent).toMatch(/^\S \d+\/82 snapshots · 11 workers · \d+\.\ds$/)
    // By 6 snapshots both failures have printed, and pushed the spinner down a line each.
    expect((spinner() as HTMLElement | null)?.style.getPropertyValue('--printed')).toBe('2')
    expect(stage.querySelectorAll('[data-failure][data-pending]')).toHaveLength(0)
    expect([...stage.querySelectorAll('[data-line]')].at(-1)?.hasAttribute('data-pending')).toBe(true)

    await vi.advanceTimersByTimeAsync(4000)

    expect(spinner()?.hasAttribute('data-spinning')).toBe(false)
    expect(stage.querySelector('[data-pending]')).toBeNull()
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
