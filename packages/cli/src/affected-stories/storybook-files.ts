import { availableParallelism } from 'node:os'
import { posix } from 'node:path'
import { type ReadStoriesMatchers, realPathOf } from './affected-stories.js'
import { rootRelative } from './changed-file-rules.js'
import { readFallowGraph } from './fallow-graph.js'
import type { ImportGraph } from './import-graph.js'
import { mapWithLimit } from './limited-map.js'
import { type RequiredStorybookInput, storiesFileTestOf } from './storybook-rules.js'
import { filesReachedAlong } from './walk-back.js'

/**
 * A Storybook whose files the graph is walked forward from: its folders and the regular expressions it matches its
 * stories files' import paths with.
 */
export interface StorybookSeedInput {
  /**
   * The folder the Storybook runs in, an absolute path.
   */
  dir: string
  /**
   * The Storybook's config folder, an absolute path.
   */
  configDir: string
  /**
   * The regular expressions the Storybook matches its stories files' import paths with, from its `stories` globs.
   */
  storiesMatchers: readonly RegExp[]
}

/**
 * Gives the files the seed files import, directly or through other files, the seeds included. A seed the graph doesn't
 * hold is left out. Visits each file once, so import cycles end.
 */
export function filesImportedFrom(graph: ImportGraph, seeds: Iterable<string>): Set<string> {
  const importsOf = new Map<string, string[]>()

  for (const [imported, importers] of graph.importersOf) {
    for (const importer of importers) {
      const imports = importsOf.get(importer) ?? []

      imports.push(imported)
      importsOf.set(importer, imports)
    }
  }

  return filesReachedAlong(graph, importsOf, seeds)
}

/**
 * Gives the files the Storybooks' graph reaches: walked forward from each Storybook's stories files, the graph files
 * whose import path one of its matchers tests, and from the graph files directly in its config folder whose name,
 * lowercased, starts with `preview` or `main`. Paths are relative to the root, `/`-separated.
 */
export function storybookFilesOf(
  graph: ImportGraph,
  root: string,
  storybooks: readonly StorybookSeedInput[],
): Set<string> {
  const seeds: string[] = []

  for (const storybook of storybooks) {
    const configFolder = rootRelative(root, storybook.configDir) || '.'
    const isStoriesFile = storiesFileTestOf(root, storybook.dir, storybook.storiesMatchers)

    for (const file of graph.files) {
      const name = posix.basename(file).toLowerCase()
      const isConfigFile =
        posix.dirname(file) === configFolder && (name.startsWith('preview') || name.startsWith('main'))

      if (isConfigFile || isStoriesFile(file)) {
        seeds.push(file)
      }
    }
  }

  return filesImportedFrom(graph, seeds)
}

/**
 * Reads a Storybook's stories matchers, a rejection counting as `undefined`.
 */
async function matchersOf(
  storybook: Pick<RequiredStorybookInput, 'dir' | 'configDir'>,
  readMatchers: ReadStoriesMatchers,
): Promise<readonly RegExp[] | undefined> {
  try {
    return await readMatchers(storybook)
  } catch {
    return undefined
  }
}

/**
 * Finds the files the Storybooks' import graph reaches in the project at `root`, with one run of Fallow's graph, the
 * same graph affected stories use, read with the root and the Storybooks' folders as real paths. Paths are relative to
 * the real root, `/`-separated. Gives `undefined` when a Storybook's stories globs can't be read or the graph can't
 * answer, and never rejects.
 *
 * @public
 */
export async function findStorybookFilesWithFallow(
  root: string,
  storybooks: readonly Pick<RequiredStorybookInput, 'dir' | 'configDir'>[],
  readMatchers: ReadStoriesMatchers,
): Promise<ReadonlySet<string> | undefined> {
  const realRoot = await realPathOf(root)
  const realStorybooks = await Promise.all(
    storybooks.map(async ({ dir, configDir }) => ({
      dir: await realPathOf(dir),
      configDir: await realPathOf(configDir),
    })),
  )
  const [matchers, graph] = await Promise.all([
    mapWithLimit(availableParallelism(), realStorybooks, (storybook) => matchersOf(storybook, readMatchers)),
    readFallowGraph(realRoot),
  ])

  if ('cantAnswer' in graph) {
    return undefined
  }

  const seedInputs: StorybookSeedInput[] = []

  for (const [index, storybook] of realStorybooks.entries()) {
    const storiesMatchers = matchers[index]

    if (storiesMatchers === undefined) {
      return undefined
    }

    seedInputs.push({ ...storybook, storiesMatchers })
  }

  return storybookFilesOf(graph, realRoot, seedInputs)
}
