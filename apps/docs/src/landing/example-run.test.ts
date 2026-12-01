import { describe, expect, it } from 'vitest'
import { buttonChange } from './button-change'
import { cliVersion } from './cli-version'
import { differsMessage, exampleRun } from './example-run'

describe('differsMessage', () => {
  it('says how many pixels differ and how many are allowed', () => {
    expect(differsMessage({ changed: 312, allowed: 20 })).toBe('312 differ, 20 allowed')
  })

  it('adds the tolerance a scaled snapshot multiplied', () => {
    expect(differsMessage({ changed: 1904, allowed: 80, mode: 'mobile', tolerance: 20, scale: 2 })).toBe(
      '1904 differ, 80 allowed (20 at scale 2)',
    )
  })
})

describe('exampleRun', () => {
  const run = exampleRun()

  it("starts with the CLI's version, and adds up to its snapshots", () => {
    expect(run.header).toBe(`visual-check ${cliVersion()} · test · 108 snapshots · 4 workers`)
    expect(run.passed + run.failures.length).toBe(run.snapshots)
    expect(run.shard.heading).toBe(`visual-check ${cliVersion()} · test · shard 1/2`)
  })

  it('reports the two stories the Button change moved, as the CLI names them', () => {
    expect(run.failures).toEqual([
      {
        storybook: 'web',
        story: 'components-button--default',
        mode: '',
        snapshot: 'web  components-button--default',
        message: differsMessage(buttonChange.button),
        pixels: buttonChange.button.changed,
        diff: '.visual-check/report/images/web/components-button--default.diff.png',
      },
      {
        storybook: 'web',
        story: 'components-modal--default',
        mode: 'mobile',
        snapshot: 'web  components-modal--default  mobile',
        message: differsMessage(buttonChange.modal),
        pixels: buttonChange.modal.changed,
        diff: '.visual-check/report/images/web/components-modal--default.mobile.diff.png',
      },
    ])
  })
})
