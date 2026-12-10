import { describe, expect, it } from 'vitest'
import { explainPlainGitBaselines, findPlainGitBaselines, readBaselineStorage } from './lfs-baselines.ts'

describe('findPlainGitBaselines', () => {
  it('passes when every baseline is an LFS pointer', () => {
    expect(
      findPlainGitBaselines([
        { path: 'packages/design-system/.visual-check/baselines/a.png', filter: 'lfs', isPointer: true },
        { path: 'test-storybooks/storybook-10-react/.visual-check/baselines/b.png', filter: 'lfs', isPointer: true },
      ]),
    ).toEqual([])
  })

  it('names a baseline whose attribute is not lfs', () => {
    expect(
      findPlainGitBaselines([
        { path: 'apps/docs/.visual-check/baselines/a.png', filter: 'lfs', isPointer: true },
        { path: 'apps/docs/.visual-check/baselines/b.png', filter: 'unspecified', isPointer: false },
        { path: 'apps/docs/.visual-check/baselines/c.png', filter: 'unset', isPointer: true },
      ]),
    ).toEqual(['apps/docs/.visual-check/baselines/b.png', 'apps/docs/.visual-check/baselines/c.png'])
  })

  it('names a baseline whose attribute is lfs but whose content is the image', () => {
    expect(
      findPlainGitBaselines([{ path: 'a/.visual-check/baselines/c.png', filter: 'lfs', isPointer: false }]),
    ).toEqual(['a/.visual-check/baselines/c.png'])
  })

  it('ignores the docs CI example', () => {
    expect(
      findPlainGitBaselines([
        {
          path: 'apps/docs/examples/ci/.visual-check/baselines/button--default.png',
          filter: 'unspecified',
          isPointer: false,
        },
      ]),
    ).toEqual([])
  })

  it('passes when there is no baseline', () => {
    expect(findPlainGitBaselines([])).toEqual([])
  })
})

describe('explainPlainGitBaselines', () => {
  it('says nothing when there is no plain baseline', () => {
    expect(explainPlainGitBaselines([])).toBe('')
  })

  it('names each file and the fix', () => {
    const message = explainPlainGitBaselines(['a/.visual-check/baselines/x.png', 'b/.visual-check/baselines/y.png'])

    expect(message).toContain('a/.visual-check/baselines/x.png')
    expect(message).toContain('b/.visual-check/baselines/y.png')
    expect(message).toContain('git lfs install')
    expect(message).toContain('git add --renormalize')
  })
})

describe('readBaselineStorage', () => {
  it('finds every baseline of the repo in LFS but the docs CI example', () => {
    const baselines = readBaselineStorage()

    expect(baselines.length).toBeGreaterThan(0)
    expect(explainPlainGitBaselines(findPlainGitBaselines(baselines))).toBe('')
  })
})
