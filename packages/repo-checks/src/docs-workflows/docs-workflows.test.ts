import { describe, expect, it } from 'vitest'
import { repoRoot } from '../workspace/manifests.ts'
import { findWorkflowCopyProblems, readCiPageAndCopies } from './docs-workflows.ts'

const page = `## Run it

\`\`\`yaml title=".github/workflows/check.yml"
name: Visual check

jobs:
  check:
    container:
      image: %browserImage%
    steps:
      - run: npm ci
\`\`\`

A fragment, which has no copy:

\`\`\`yaml
      - run: git lfs pull
\`\`\`
`

const copy = `jobs:
  check:
    container:
      image: ghcr.io/visual-check/chromium:157.0.0
    steps:
      - run: npm ci
`

const check = (copies: Record<string, string>, browserVersion = '157.0.0') =>
  findWorkflowCopyProblems(page, new Map(Object.entries(copies)), browserVersion)

describe('findWorkflowCopyProblems', () => {
  it('passes a copy equal to the page', () => {
    expect(check({ 'docs-check.yml': `name: Visual check\n\n${copy}` })).toEqual([])
  })

  it('allows a different name, a leading comment and lines tagged as not shown', () => {
    const tagged = copy.replace('    steps:', '    defaults: # docs: not shown\n    steps:')

    expect(check({ 'docs-check.yml': `# A copy of the page's workflow.\n\nname: Docs example\n\n${tagged}` })).toEqual(
      [],
    )
  })

  it('reports the first untagged extra line with its line number', () => {
    const extra = copy.replace('    steps:', '    timeout-minutes: 5\n    steps:')

    expect(check({ 'docs-check.yml': `name: Visual check\n\n${extra}` })).toEqual([
      expect.stringMatching(
        /^\.github\/workflows\/docs-check\.yml:7: .*` {4}steps:`.*` {4}timeout-minutes: 5`; tag a line .* # docs: not shown$/,
      ),
    ])
  })

  it('gives no tagging hint when the copy is missing a line', () => {
    const [problem] = check({ 'docs-check.yml': 'name: Visual check\n\njobs:\n' })

    expect(problem).toMatch(/where the copy has `\(nothing\)`$/)
  })

  it('reports a copy that ends early or runs on', () => {
    expect(check({ 'docs-check.yml': 'name: Visual check\n\njobs:\n' })).toEqual([
      expect.stringMatching(/^\.github\/workflows\/docs-check\.yml:end: /),
    ])
    expect(check({ 'docs-check.yml': `name: Visual check\n\n${copy}      - run: ls\n` })).toEqual([
      expect.stringMatching(/^\.github\/workflows\/docs-check\.yml:9: /),
    ])
  })

  it("reports a copy whose image isn't the example's browser version", () => {
    const [problem] = check({ 'docs-check.yml': `name: Visual check\n\n${copy}` }, '158.0.0')

    expect(problem).toMatch(
      /^\.github\/workflows\/docs-check\.yml:6: .*chromium:158\.0\.0` where the copy has .*chromium:157\.0\.0`/,
    )
  })

  it("throws on a placeholder the check can't fill", () => {
    const other = page.replace('%browserImage%', '%browserVersion%')

    expect(() => findWorkflowCopyProblems(other, new Map([['docs-check.yml', copy]]), '157.0.0')).toThrow(
      /%browserVersion%/,
    )
  })

  it('reports a workflow with no copy', () => {
    expect(check({})).toEqual([
      '.github/workflows/check.yml on the CI page has no copy at .github/workflows/docs-check.yml',
    ])
  })

  it('reports a copy with no workflow on the page', () => {
    expect(check({ 'docs-check.yml': `name: Visual check\n\n${copy}`, 'docs-other.yml': copy })).toEqual([
      '.github/workflows/docs-other.yml copies no full workflow on the CI page (apps/docs/content/docs/(guides)/ci.mdx)',
    ])
  })
})

describe('the real tree', () => {
  it('copies every full workflow on the CI page exactly', () => {
    const { page: ciPage, copies, browserVersion } = readCiPageAndCopies(repoRoot)

    expect(copies.size).toBeGreaterThan(0)
    expect(browserVersion).toMatch(/^\d+\.\d+\.\d+$/)
    expect(findWorkflowCopyProblems(ciPage, copies, browserVersion)).toEqual([])
  })
})
