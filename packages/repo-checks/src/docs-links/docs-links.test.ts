import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { repoRoot } from '../workspace/manifests.ts'
import {
  type CliSideFile,
  docsPageExists,
  docsPageSlug,
  findAddressMismatch,
  findMissingDocsPages,
  findStrayDocsLinks,
  readCliSideFiles,
} from './docs-links.ts'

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

describe('findMissingDocsPages', () => {
  const pages =
    (...names: string[]) =>
    (page: string) =>
      names.includes(page)

  it('reports a call to a missing page as path:line', () => {
    const problems = findMissingDocsPages(
      [file('packages/cli/src/a.ts', "const a = 1\nconst url = docsUrlOf('remote-contents')\n")],
      pages('remote-content'),
    )

    expect(problems).toEqual([
      "packages/cli/src/a.ts:2: docsUrlOf('remote-contents') links /docs/remote-contents, which has no page in apps/docs/content/docs",
    ])
  })

  it('passes a call to an existing page, in either quotes', () => {
    const files = [file('packages/cli/src/a.ts', `docsUrlOf('remote-content')\ndocsUrlOf("remote-content")`)]

    expect(findMissingDocsPages(files, pages('remote-content'))).toEqual([])
  })

  it('reports a call whose argument is not a string literal', () => {
    expect(findMissingDocsPages([file('packages/cli/src/a.ts', 'docsUrlOf(page)')], pages())).toEqual([
      expect.stringMatching(/^packages\/cli\/src\/a\.ts:1: .*literal/),
    ])
  })

  it('skips docs-url.ts', () => {
    const files = [file('packages/cli/src/docs-site/docs-url.ts', 'export function docsUrlOf(page: string) {}')]

    expect(findMissingDocsPages(files, pages())).toEqual([])
  })
})

describe('docsPageSlug', () => {
  it('turns a flat page into its slug', () => {
    expect(docsPageSlug('modes.mdx')).toBe('modes')
  })

  it('leaves a group folder out of the slug', () => {
    expect(docsPageSlug('(guides)/modes.mdx')).toBe('modes')
    expect(docsPageSlug('(a)/(b)/c.mdx')).toBe('c')
  })

  it('turns the index in a group into the docs index', () => {
    expect(docsPageSlug('(guides)/index.mdx')).toBe('')
  })

  it('turns <page>/index.mdx into the page', () => {
    expect(docsPageSlug('b/index.mdx')).toBe('b')
    expect(docsPageSlug('(guides)/b/index.mdx')).toBe('b')
  })
})

describe('docsPageExists', () => {
  const folders: string[] = []

  afterEach(() => {
    for (const folder of folders.splice(0)) {
      rmSync(folder, { recursive: true, force: true })
    }
  })

  it('finds a page as <page>.mdx or <page>/index.mdx, in a group folder or not', () => {
    const folder = mkdtempSync(join(tmpdir(), 'docs-pages-'))

    folders.push(folder)

    for (const path of [
      'apps/docs/content/docs/a.mdx',
      'apps/docs/content/docs/b/index.mdx',
      'apps/docs/content/docs/(guides)/d.mdx',
      'apps/docs/content/docs/(guides)/index.mdx',
      'apps/docs/content/docs/(reference)/e/index.mdx',
    ]) {
      mkdirSync(dirname(join(folder, path)), { recursive: true })
      writeFileSync(join(folder, path), 'x')
    }

    const root = pathToFileURL(`${folder}/`)

    expect(docsPageExists(root, 'a')).toBe(true)
    expect(docsPageExists(root, 'b')).toBe(true)
    expect(docsPageExists(root, 'd')).toBe(true)
    expect(docsPageExists(root, '')).toBe(true)
    expect(docsPageExists(root, 'e')).toBe(true)
    expect(docsPageExists(root, 'c')).toBe(false)
    expect(docsPageExists(root, 'guides')).toBe(false)
  })

  it("finds a section by its heading's anchor, and no anchor that no heading makes", () => {
    const folder = mkdtempSync(join(tmpdir(), 'docs-pages-'))
    const path = join(folder, 'apps/docs/content/docs/(guides)/a.mdx')

    folders.push(folder)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, '## Set up\n\n### When `npx` runs an older release\n\nNot ## a heading\n')

    const root = pathToFileURL(`${folder}/`)

    expect(docsPageExists(root, 'a#set-up')).toBe(true)
    expect(docsPageExists(root, 'a#when-npx-runs-an-older-release')).toBe(true)
    expect(docsPageExists(root, 'a#a-heading')).toBe(false)
    expect(docsPageExists(root, 'a#missing')).toBe(false)
    expect(docsPageExists(root, 'b#set-up')).toBe(false)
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

  it('links only docs pages that exist', () => {
    expect(findMissingDocsPages(readCliSideFiles(repoRoot), (page) => docsPageExists(repoRoot, page))).toEqual([])
  })
})
