import { describe, expect, it } from 'vitest'
import { exampleRun } from './example-run'
import { firstRun } from './first-run'

describe('firstRun', () => {
  const run = firstRun()

  it("writes a baseline for each of the example run's snapshots, each once", () => {
    expect(run.snapshots).toBe(exampleRun().snapshots)
    expect(run.baselines).toHaveLength(run.snapshots)
    expect(new Set(run.baselines).size).toBe(run.baselines.length)
  })

  it('writes them in the order Storybook lists the stories, each story then its dark mode', () => {
    expect(run.baselines.slice(0, 3)).toEqual([
      'components-button--default',
      'components-button--default.dark',
      'components-button--variants',
    ])
    expect(run.baselines.at(-1)).toBe('components-themetoggle--hover.dark')
  })

  it('has the update and the check report the same run, the same CLI, in the same repo as the other demos', () => {
    expect(run.headers.update.replace(' · update · ', ' · test · ')).toBe(run.headers.check)
    expect(run.headers.check).toBe(exampleRun().header)
    expect(run.folder).toBe(exampleRun().folder)
    expect(run.baselinesDir.startsWith(`${run.storybook.folder}/`)).toBe(true)
  })
})
