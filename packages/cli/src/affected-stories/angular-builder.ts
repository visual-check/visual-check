import { readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { rootRelative } from './changed-file-rules.js'

/**
 * What an Angular Storybook gets from the builder target that runs it, rather than from its config folder.
 */
export interface BuilderFiles {
  /**
   * The `angular.json` or `project.json` files that define a Storybook target for the config folder, relative to the
   * root, `/`-separated.
   */
  workspaceFiles: readonly string[]
  /**
   * The global styles and scripts those targets, and the build targets their `browserTarget` names, list, relative to
   * the root, `/`-separated.
   */
  entries: readonly string[]
}

/**
 * The prefix of the builders, or Nx executors, that run an Angular Storybook.
 */
const storybookBuilderPrefix = '@storybook/angular:'

/**
 * The config folder an Angular Storybook target uses when its options name none.
 */
const defaultConfigDir = '.storybook'

/**
 * Tells whether a value is a plain object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Gives a target's option sets: its `options` and each of its `configurations`, which may override them.
 */
function optionSetsOf(target: Record<string, unknown>): Record<string, unknown>[] {
  const configurations = isRecord(target.configurations) ? Object.values(target.configurations) : []

  return [target.options, ...configurations].filter(isRecord)
}

/**
 * Gives the files an option set's `styles` and `scripts` list, as written: a string, or an object's `input`.
 */
function globalEntriesOf(options: Record<string, unknown>): string[] {
  return [options.styles, options.scripts].flatMap((list) =>
    (Array.isArray(list) ? list : []).flatMap((entry: unknown) => {
      const input = isRecord(entry) ? entry.input : entry

      return typeof input === 'string' ? [input] : []
    }),
  )
}

/**
 * Gives a workspace file's projects, each with its targets: every project of an `angular.json`, or the one project a
 * `project.json` defines, named by its `name`. Targets sit under `architect` or `targets`.
 */
function projectsOf(document: unknown): Map<string, Record<string, unknown>> {
  if (!isRecord(document)) {
    return new Map()
  }

  const projects = isRecord(document.projects)
    ? Object.entries(document.projects)
    : [[typeof document.name === 'string' ? document.name : '', document] as const]

  return new Map(
    projects.flatMap(([name, project]) => {
      const targets = isRecord(project) ? (project.architect ?? project.targets) : undefined

      return isRecord(targets) ? [[name, targets] as const] : []
    }),
  )
}

/**
 * Gives the target a `browserTarget` or `buildTarget` such as `app:build:production` names, when the same workspace
 * file defines it.
 */
function namedTarget(
  projects: Map<string, Record<string, unknown>>,
  reference: unknown,
): Record<string, unknown> | undefined {
  if (typeof reference !== 'string') {
    return undefined
  }

  const [project = '', target = ''] = reference.split(':')
  const named = projects.get(project)?.[target]

  return isRecord(named) ? named : undefined
}

/**
 * Gives the global styles and scripts, as absolute paths, of the Angular Storybook targets in a parsed `angular.json`
 * or `project.json` that run the Storybook in `configDir`, plus those of the build targets their `browserTarget` names
 * in the same file. A target runs it when its builder, or Nx executor, starts with `@storybook/angular:` and one of its
 * option sets names `configDir`, `.storybook` when none does. Paths are relative to `workspaceRoot`, as the Angular
 * builder reads them. Gives `undefined` when no target runs the Storybook.
 */
export function builderEntriesIn(document: unknown, workspaceRoot: string, configDir: string): string[] | undefined {
  const projects = projectsOf(document)
  const storybookTargets = [...projects.values()]
    .flatMap((targets) => Object.values(targets))
    .filter(isRecord)
    .filter((target) => {
      const builder = target.builder ?? target.executor

      return typeof builder === 'string' && builder.startsWith(storybookBuilderPrefix)
    })
    .filter((target) => {
      const configDirs = optionSetsOf(target).map(({ configDir: dir }) => dir)
      const named = configDirs.filter((dir): dir is string => typeof dir === 'string')

      return (named.length === 0 ? [defaultConfigDir] : named).some((dir) => resolve(workspaceRoot, dir) === configDir)
    })

  if (storybookTargets.length === 0) {
    return undefined
  }

  const optionSets = storybookTargets.flatMap((target) => {
    const own = optionSetsOf(target)
    const built = own.flatMap(({ browserTarget, buildTarget }) =>
      [namedTarget(projects, browserTarget), namedTarget(projects, buildTarget)].filter(isRecord).flatMap(optionSetsOf),
    )

    return [...own, ...built]
  })

  return [...new Set(optionSets.flatMap(globalEntriesOf).map((entry) => resolve(workspaceRoot, entry)))]
}

/**
 * Reads and parses a JSON file, or gives `undefined` when it's missing or isn't JSON.
 */
async function readJson(path: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch {
    return undefined
  }
}

/**
 * Gives the folders from `folder` up to `root`, both included. Gives only `root` when `folder` isn't inside it.
 */
function foldersUpTo(root: string, folder: string): string[] {
  const relativePath = rootRelative(root, folder)

  if (relativePath === '..' || relativePath.startsWith('../') || resolve(root, relativePath) !== folder) {
    return [root]
  }

  const folders = [folder]

  while (folders.at(-1) !== root) {
    folders.push(dirname(folders.at(-1) as string))
  }

  return folders
}

/**
 * Gives the folder an Nx workspace's paths are relative to: the nearest of `folders` that holds `nx.json`, else the
 * root, the last of them.
 */
async function nxWorkspaceRootOf(folders: readonly string[]): Promise<string> {
  for (const folder of folders) {
    if ((await readJson(join(folder, 'nx.json'))) !== undefined) {
      return folder
    }
  }

  return folders.at(-1) as string
}

/**
 * A workspace file that defines a Storybook target for a config folder, with that target's global styles and scripts,
 * as absolute paths.
 */
interface WorkspaceFileEntries {
  /**
   * The `angular.json` or `project.json`, an absolute path.
   */
  file: string
  /**
   * The global styles and scripts it lists for the Storybook, absolute paths.
   */
  entries: string[]
}

/**
 * Reads the `angular.json` and `project.json` in the first of `folders`, and gives those that define a Storybook
 * target for `configDir`. An `angular.json`'s paths are relative to its folder, and a `project.json`'s to the nearest
 * of `folders` that holds `nx.json`, else the last of them.
 */
async function workspaceFilesIn(folders: readonly string[], configDir: string): Promise<WorkspaceFileEntries[]> {
  const folder = folders[0] as string
  const found = await Promise.all(
    ['angular.json', 'project.json'].map(async (name) => {
      const file = join(folder, name)
      const document = await readJson(file)

      if (document === undefined) {
        return []
      }

      const workspaceRoot = name === 'angular.json' ? folder : await nxWorkspaceRootOf(folders)
      const entries = builderEntriesIn(document, workspaceRoot, configDir)

      return entries === undefined ? [] : [{ file, entries }]
    }),
  )

  return found.flat()
}

/**
 * Reads what an Angular Storybook gets from its builder target: it looks for an `angular.json` and a `project.json`
 * in the config folder and each folder above it up to the root, and reads the Storybook targets in them that run the
 * Storybook in `configDir`, by the rules of `builderEntriesIn`. An `angular.json`'s paths are relative to its folder,
 * and a `project.json`'s to the nearest folder above it that holds `nx.json`, else the root. Both paths are absolute
 * and real. Gives `undefined` when no target runs the Storybook, as for any Storybook that isn't Angular. A file that
 * is missing or isn't JSON counts as none.
 */
export async function readBuilderFiles(root: string, configDir: string): Promise<BuilderFiles | undefined> {
  const folders = foldersUpTo(root, configDir)
  const found = (
    await Promise.all(folders.map((_folder, index) => workspaceFilesIn(folders.slice(index), configDir)))
  ).flat()

  if (found.length === 0) {
    return undefined
  }

  return {
    workspaceFiles: found.map(({ file }) => rootRelative(root, file)),
    entries: [...new Set(found.flatMap(({ entries }) => entries.map((entry) => rootRelative(root, entry))))],
  }
}
