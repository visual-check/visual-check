import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ciRun } from '@/landing/data/ci-run'
import { macRun } from '@/landing/data/mac-run'
import { Features, resultOf } from './features'

const markup = renderToStaticMarkup(<Features />)

describe('resultOf', () => {
  it('gives the time with one decimal, as visual-check prints it', () => {
    expect(resultOf(108, 13)).toBe('108 passed in 13.0s')
    expect(resultOf(108, 8.5)).toBe('108 passed in 8.5s')
    expect(resultOf(110, 15.54)).toBe('110 passed in 15.5s')
  })
})

describe('the features section', () => {
  it('passed every story on all three computers, so the figure counts all of them', () => {
    expect([macRun.passed, ciRun.linux.passed, ciRun.windows.passed]).toEqual([
      ciRun.stories,
      ciRun.stories,
      ciRun.stories,
    ])
    expect(markup).toContain(`>${ciRun.stories} of ${ciRun.stories}<`)
  })

  it("shows each computer's result from the run it cites", () => {
    for (const [passed, seconds] of [
      [macRun.passed, macRun.amd64],
      [ciRun.linux.passed, ciRun.linux.seconds],
      [ciRun.windows.passed, ciRun.windows.seconds],
    ] as const) {
      expect(markup).toContain(resultOf(passed, seconds))
    }
  })

  it("times dnd-kit's five Storybooks in the margin, with the stories they hold", () => {
    expect(markup).toContain(`>${ciRun.dndKit.seconds.toFixed(1)}s<`)
    expect(markup).toContain(`${ciRun.dndKit.passed} stories, in one CI run`)
  })

  it('links the CI run its numbers come from', () => {
    expect(markup).toContain(`href="${ciRun.url}"`)
  })
})
