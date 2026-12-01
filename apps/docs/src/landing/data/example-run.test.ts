import { describe, expect, it } from 'vitest'
import { buttonChange } from './button-change'
import { cliVersion } from './cli-version'
import { differsMessage, exampleRun } from './example-run'

describe('differsMessage', () => {
  it('says how many pixels differ and how many are allowed', () => {
    expect(differsMessage({ changed: 1358, allowed: 20 })).toBe('1358 differ, 20 allowed')
  })
})

describe('exampleRun', () => {
  const run = exampleRun()

  it("starts with the CLI's version, and adds up to its snapshots", () => {
    expect(run.header).toBe(`visual-check ${cliVersion()} · test · 82 snapshots · 11 workers`)
    expect(run.passed + run.failures.length).toBe(run.snapshots)
  })

  it('reports the Button stories the change moved, as the CLI names them', () => {
    expect(run.failures[0]).toEqual({
      storybook: 'design-system',
      story: 'components-button--default',
      mode: '',
      snapshot: 'design-system  components-button--default',
      message: differsMessage(buttonChange.button),
      pixels: buttonChange.button.changed,
      diff: '.visual-check/report/images/design-system/components-button--default.diff.png',
    })
    expect(run.failures[1]?.snapshot).toBe('design-system  components-button--default  dark')
    expect(run.failures[2]?.message).toBe(differsMessage(buttonChange.variants))
    expect(new Set(run.failures.map((failure) => failure.story))).toEqual(
      new Set([
        'components-button--default',
        'components-button--variants',
        'components-button--hover',
        'components-button--active',
      ]),
    )
  })

  it('prints every failure once while it runs, each after the one before', () => {
    expect(new Set(run.printed)).toEqual(new Set(run.failures))
    expect(run.printed).toHaveLength(run.failures.length)
    expect(run.printedAt).toHaveLength(run.printed.length)
    expect(run.printedAt).toEqual([...run.printedAt].sort((a, b) => a - b))
  })

  it("sums up the design system's failures and the site's passes on CI", () => {
    expect(run.summaries.map((summary) => summary.counts)).toEqual([
      `${run.passed} passed · ${run.failures.length} differs`,
      '129 passed',
    ])
  })
})
