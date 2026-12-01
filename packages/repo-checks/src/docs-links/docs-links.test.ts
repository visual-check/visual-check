import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { repoRoot } from '../workspace/manifests.ts'
import { type CliSideFile, findAddressMismatch, findStrayDocsLinks, readCliSideFiles } from './docs-links.ts'

const file = (path: string, content: string): CliSideFile => ({ path, content })

const docsUrlSource = `const docsSiteUrl = 'https://visual-check.vercel.app'\n`
const appSiteSource = `export const siteUrl = 'https://visual-check.vercel.app'\n`

describe('findStrayDocsLinks', () => {
  it('reports each occurrence of the docs host as path:line', () => {
    const problems = findStrayDocsLinks([
      file('packages/cli/src/a.ts', "const a = 1\nconst url = 'https://visual-check.vercel.app/docs/ci'\n"),
      file('packages/cli/skill/SKILL.md', 'see visual-check.vercel.app/docs'),
    ])

    expect(problems).toHaveLength(2)
    expect(problems[0]).toMatch(/^packages\/cli\/src\/a\.ts:2: /)
    expect(problems[1]).toMatch(/^packages\/cli\/skill\/SKILL\.md:1: /)
  })

  it('allows the docs host in docs-url.ts', () => {
    expect(findStrayDocsLinks([file('packages/cli/src/docs-site/docs-url.ts', docsUrlSource)])).toEqual([])
  })

  it('passes files without the host', () => {
    expect(findStrayDocsLinks([file('packages/cli/src/a.ts', "docsUrlOf('ci')")])).toEqual([])
  })
})

describe('findAddressMismatch', () => {
  it('passes when both files hold the same address', () => {
    expect(findAddressMismatch(docsUrlSource, appSiteSource)).toEqual([])
  })

  it('reports when the addresses differ', () => {
    const problems = findAddressMismatch(docsUrlSource, `export const siteUrl = 'https://example.com'\n`)

    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('https://example.com')
    expect(problems[0]).toContain('https://visual-check.vercel.app')
  })

  it('reads the address from its identifier, not from another string', () => {
    const cli = `const other = 'https://elsewhere.dev'\n${docsUrlSource}`
    const app = `export const siteName = 'https://elsewhere.dev'\n${appSiteSource}`

    expect(findAddressMismatch(cli, app)).toEqual([])
    expect(findAddressMismatch("const other = 'https://elsewhere.dev'", appSiteSource)).toEqual([
      expect.stringContaining('docs-url.ts'),
    ])
  })

  it('reports each file whose address cannot be found', () => {
    expect(findAddressMismatch('const x = 1', appSiteSource)).toEqual([expect.stringContaining('docs-url.ts')])
    expect(findAddressMismatch(docsUrlSource, 'const x = 1')).toEqual([expect.stringContaining('site.ts')])
    expect(findAddressMismatch('', '')).toHaveLength(2)
  })
})

describe('readCliSideFiles', () => {
  const folders: string[] = []

  afterEach(() => {
    for (const folder of folders.splice(0)) {
      rmSync(folder, { recursive: true, force: true })
    }
  })

  it('reads the CLI-side sources and leaves out tests and fixtures', () => {
    const folder = mkdtempSync(join(tmpdir(), 'docs-links-'))

    folders.push(folder)

    const paths = [
      'packages/cli/src/a.ts',
      'packages/cli/src/ui/b.tsx',
      'packages/cli/src/a.test.ts',
      'packages/cli/src/ui/b.test.tsx',
      'packages/cli/src/x.fixture.ts',
      'packages/cli/src/y.fixture.tsx',
      'packages/cli/skill/SKILL.md',
      'packages/storybook/src/s.ts',
      'packages/storybook-addon/src/t.ts',
      'packages/cli/other/u.ts',
      'packages/cli/skill/node_modules/dep/index.js',
    ]

    for (const path of paths) {
      mkdirSync(dirname(join(folder, path)), { recursive: true })
      writeFileSync(join(folder, path), 'x')
    }

    expect(
      readCliSideFiles(pathToFileURL(`${folder}/`))
        .map((entry) => entry.path)
        .sort(),
    ).toEqual([
      'packages/cli/skill/SKILL.md',
      'packages/cli/src/a.ts',
      'packages/cli/src/ui/b.tsx',
      'packages/storybook-addon/src/t.ts',
      'packages/storybook/src/s.ts',
    ])
  })
})

describe('the real tree', () => {
  it('finds the docs host in no CLI-side file but docs-url.ts', () => {
    expect(readCliSideFiles(repoRoot).length).toBeGreaterThan(0)
    expect(findStrayDocsLinks(readCliSideFiles(repoRoot))).toEqual([])
  })

  it('holds one address in the CLI and the docs app', () => {
    const read = (path: string) => readFileSync(new URL(path, repoRoot), 'utf8')

    expect(
      findAddressMismatch(
        read('packages/cli/src/docs-site/docs-url.ts'),
        read('apps/docs/src/site-metadata/site/site.ts'),
      ),
    ).toEqual([])
  })
})
