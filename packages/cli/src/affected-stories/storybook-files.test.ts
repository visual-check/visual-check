import { symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { ReadStoriesMatchers } from './affected-stories.js'
import { keepFallowOffSystemCertificates } from './fallow-project.fixture.js'
import { makeFolder, removeRepos, writeFiles } from './git-repo.fixture.js'
import type { ImportGraph } from './import-graph.js'
import {
  filesImportedFrom,
  findStorybookFilesWithFallow,
  type StorybookSeedInput,
  storybookFilesOf,
} from './storybook-files.js'

/**
 * The project root the tests use. Never read from disk.
 */
const root = '/project'

/**
 * Builds a graph from `[importer, imported]` pairs, with every file the pairs name in it.
 */
function graphOf(edges: readonly (readonly [string, string])[], extraFiles: readonly string[] = []): ImportGraph {
  const files = new Set<string>(extraFiles)
  const importersOf = new Map<string, string[]>()

  for (const [importer, imported] of edges) {
    files.add(importer)
    files.add(imported)
    importersOf.set(imported, [...(importersOf.get(imported) ?? []), importer])
  }

  return { files, importersOf }
}

/**
 * A Storybook at `dir`, relative to the root, with its config in `.storybook/` and stories files ending in
 * `.stories.tsx` under it.
 */
function storybookAt(dir: string, storiesMatchers: readonly RegExp[] = [/^\.\/.*\.stories\.tsx$/]): StorybookSeedInput {
  return { dir: join(root, dir), configDir: join(root, dir, '.storybook'), storiesMatchers }
}

describe('filesImportedFrom', () => {
  it('reaches a direct import and the seed itself', () => {
    const graph = graphOf([['story.ts', 'button.ts']])

    expect(filesImportedFrom(graph, ['story.ts'])).toEqual(new Set(['story.ts', 'button.ts']))
  })

  it('reaches imports through a chain, and not the importers of the seed', () => {
    const graph = graphOf([
      ['app.ts', 'story.ts'],
      ['story.ts', 'button.ts'],
      ['button.ts', 'theme.ts'],
    ])

    expect(filesImportedFrom(graph, ['story.ts'])).toEqual(new Set(['story.ts', 'button.ts', 'theme.ts']))
  })

  it('stops on a cycle', () => {
    const graph = graphOf([
      ['a.ts', 'b.ts'],
      ['b.ts', 'c.ts'],
      ['c.ts', 'a.ts'],
    ])

    expect(filesImportedFrom(graph, ['a.ts'])).toEqual(new Set(['a.ts', 'b.ts', 'c.ts']))
  })

  it('leaves out a seed that is not in the graph', () => {
    const graph = graphOf([['a.ts', 'b.ts']])

    expect(filesImportedFrom(graph, ['missing.ts', 'b.ts'])).toEqual(new Set(['b.ts']))
  })

  it('reaches nothing from no seed', () => {
    const graph = graphOf([['a.ts', 'b.ts']])

    expect(filesImportedFrom(graph, [])).toEqual(new Set())
  })
})

describe('storybookFilesOf', () => {
  it('walks forward from the stories files', () => {
    const graph = graphOf([
      ['src/button.stories.tsx', 'src/button.tsx'],
      ['src/button.tsx', 'src/theme.ts'],
      ['electron/main-window.ts', 'electron/ipc.ts'],
    ])

    expect(storybookFilesOf(graph, root, [storybookAt('.')])).toEqual(
      new Set(['src/button.stories.tsx', 'src/button.tsx', 'src/theme.ts']),
    )
  })

  it('tests a stories file that sits outside the Storybook folder by its `../` import path', () => {
    const graph = graphOf([['packages/ui/button.stories.tsx', 'packages/ui/button.tsx']], ['apps/other.stories.tsx'])
    const storybook = storybookAt('apps/storybook', [/^\.\.\/\.\.\/packages\/ui\/.*\.stories\.tsx$/])

    expect(storybookFilesOf(graph, root, [storybook])).toEqual(
      new Set(['packages/ui/button.stories.tsx', 'packages/ui/button.tsx']),
    )
  })

  it('walks forward from `preview` and `main` files directly in the config folder, whatever their case', () => {
    const graph = graphOf([
      ['.storybook/Preview.tsx', 'src/decorators.tsx'],
      ['.storybook/MAIN.ts', 'src/addons.ts'],
      ['.storybook/manager.ts', 'src/manager-theme.ts'],
    ])

    expect(storybookFilesOf(graph, root, [storybookAt('.', [])])).toEqual(
      new Set(['.storybook/Preview.tsx', 'src/decorators.tsx', '.storybook/MAIN.ts', 'src/addons.ts']),
    )
  })

  it('leaves out a `preview` file in a subfolder of the config folder', () => {
    const graph = graphOf([['.storybook/parts/preview-x.ts', 'src/x.ts']])

    expect(storybookFilesOf(graph, root, [storybookAt('.', [])])).toEqual(new Set())
  })

  it('reads a config folder at the root as `.`', () => {
    const graph = graphOf([
      ['preview.ts', 'src/decorators.tsx'],
      ['src/preview.ts', 'src/other.ts'],
    ])
    const storybook = { dir: root, configDir: root, storiesMatchers: [] }

    expect(storybookFilesOf(graph, root, [storybook])).toEqual(new Set(['preview.ts', 'src/decorators.tsx']))
  })

  it('joins what several Storybooks reach, each with its own folders and matchers', () => {
    const graph = graphOf([
      ['apps/web/src/page.stories.tsx', 'packages/ui/card.tsx'],
      ['apps/docs/.storybook/preview.ts', 'apps/docs/theme.ts'],
      ['apps/admin/src/table.stories.tsx', 'apps/admin/src/table.tsx'],
    ])
    const web = storybookAt('apps/web')
    const docs = storybookAt('apps/docs', [])

    expect(storybookFilesOf(graph, root, [web, docs])).toEqual(
      new Set([
        'apps/web/src/page.stories.tsx',
        'packages/ui/card.tsx',
        'apps/docs/.storybook/preview.ts',
        'apps/docs/theme.ts',
      ]),
    )
  })

  it('reaches nothing for no Storybook', () => {
    const graph = graphOf([['src/button.stories.tsx', 'src/button.tsx']])

    expect(storybookFilesOf(graph, root, [])).toEqual(new Set())
  })
})

describe('findStorybookFilesWithFallow', () => {
  /**
   * The project's real folder.
   */
  let project: string
  /**
   * A symlink to the project, which the tests reach it through.
   */
  let linked: string

  beforeAll(() => {
    keepFallowOffSystemCertificates()
    project = makeFolder()
    writeFiles(project, {
      'package.json': '{ "name": "storybook-files", "private": true, "type": "module" }\n',
      '.storybook/main.ts': "export default { stories: ['../src/**/*.stories.ts'] }\n",
      '.storybook/preview.ts': "import { theme } from '../src/theme.js'\n\nexport default { theme }\n",
      'src/theme.ts': 'export const theme = 1\n',
      'src/button.stories.ts': "import { Button } from './button.js'\n\nexport default { component: Button }\n",
      'src/button.ts': 'export const Button = 2\n',
      'electron/main.ts': "import { ipc } from './ipc.js'\n\nexport const app = ipc\n",
      'electron/ipc.ts': 'export const ipc = 3\n',
    })
    linked = join(makeFolder(), 'link')
    symlinkSync(project, linked)
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    removeRepos()
  })

  /**
   * The Storybook of the project, reached through the symlink.
   */
  const storybooks = () => [{ dir: linked, configDir: join(linked, '.storybook') }]

  it('gives the files the stories files and preview reach, reading the globs from the real folders', async () => {
    const reads: string[] = []
    const readMatchers: ReadStoriesMatchers = async (storybook) => {
      reads.push(storybook.dir, storybook.configDir)

      return [/^\.\/src\/.*\.stories\.ts$/]
    }

    expect(await findStorybookFilesWithFallow(linked, storybooks(), readMatchers)).toEqual(
      new Set([
        '.storybook/main.ts',
        '.storybook/preview.ts',
        'src/theme.ts',
        'src/button.stories.ts',
        'src/button.ts',
      ]),
    )
    expect(reads).toEqual([project, join(project, '.storybook')])
  })

  it("can't tell when a Storybook's globs can't be read", async () => {
    expect(await findStorybookFilesWithFallow(linked, storybooks(), async () => undefined)).toBeUndefined()
  })

  it("can't tell when reading a Storybook's globs rejects", async () => {
    const readMatchers: ReadStoriesMatchers = () => Promise.reject(new Error('The reader failed.'))

    expect(await findStorybookFilesWithFallow(linked, storybooks(), readMatchers)).toBeUndefined()
  })
})
