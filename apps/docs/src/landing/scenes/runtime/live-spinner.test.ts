// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineScene } from './define-scene'
import { durationOf, progressWordsOf, spin } from './live-spinner'
import { createSceneController } from './scene'
import { stageWith } from './stage.fixture'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('durationOf', () => {
  it('words a duration as the CLI does: milliseconds under a second, then tenths', () => {
    expect(durationOf(0)).toBe('0 ms')
    expect(durationOf(300)).toBe('300 ms')
    expect(durationOf(999.6)).toBe('1.0s')
    expect(durationOf(11_480)).toBe('11.4s')
  })
})

describe('progressWordsOf', () => {
  it('counts the snapshots done, the workers and the time, in the singular for one', () => {
    expect(progressWordsOf(54, 108, 4, 6200)).toBe('54/108 snapshots · 4 workers · 6.2s')
    expect(progressWordsOf(0, 1, 1, 300)).toBe('0/1 snapshot · 1 worker · 300 ms')
  })
})

describe('spin', () => {
  it("counts up to the run's snapshots at its pace, calling back before each frame, then empties the line", async () => {
    const { stage } = stageWith('<span data-spinner="" data-snapshots="6" data-workers="2" data-seconds="1.2"></span>')
    const counts: number[] = []
    const texts: string[] = []
    const scene = defineScene({
      reset() {},
      async run(t) {
        const spinner = t.$('[data-spinner]')

        await spin(t, spinner, (done) => {
          counts.push(done)
          queueMicrotask(() => texts.push(spinner.textContent ?? ''))
        })
      },
    })

    createSceneController(stage, scene, () => {}).play()
    await vi.runAllTimersAsync()

    expect(counts).toEqual([0, 3, 6])
    expect(texts).toEqual([
      '⠋ 0/6 snapshots · 2 workers · 0 ms',
      '⠙ 3/6 snapshots · 2 workers · 600 ms',
      '⠹ 6/6 snapshots · 2 workers · 1.2s',
    ])
    expect(stage.querySelector('[data-spinner]')?.textContent).toBe('')
  })
})
