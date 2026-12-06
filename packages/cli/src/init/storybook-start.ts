import { join, posix } from 'node:path'
import { relativePathOf } from './find-storybooks.js'
import {
  commandInFolderOf,
  commandLineOf,
  isJsonObject,
  nonEmptyTextOf,
  nxCommandOf,
  type PackageManager,
  runPackageScriptCommandOf,
  runScriptCommandOf,
  storybookCommandOf,
} from './package-manager.js'
import {
  callConfigDir,
  defaultConfigDir,
  type StorybookCall,
  storybookCallsOf,
  tidyFolder,
} from './storybook-scripts.js'
import { packageManagerListOf, type Workspace } from './workspace.js'

/**
 * How a Storybook starts: a `storybook dev` call in a script, or an Nx target of the project its package is.
 */
export type StorybookStart =
  | {
      /**
       * A script starts it: one of its package's, or of the root package.
       */
      kind: 'script'
      /**
       * The `storybook dev` call that starts it.
       */
      call: StorybookCall
      /**
       * The absolute folder of the `package.json` that holds the script: the Storybook's package's, or the root's.
       */
      packageDir: string
      /**
       * The name that `package.json` gives, or `undefined` when it names none.
       */
      packageName: string | undefined
    }
  | {
      /**
       * An Nx target starts it: the `storybook` target of its `project.json`, a `run-commands` target there whose
       * command runs `storybook dev`, or the one `@nx/storybook/plugin` infers.
       */
      kind: 'nx'
      /**
       * The Nx project the target belongs to.
       */
      project: string
      /**
       * The name of the target.
       */
      target: string
      /**
       * The port the target's `port` option sets, or `undefined` when it sets none, it isn't a port, or the target is
       * inferred.
       */
      port: number | undefined
      /**
       * The folder the target runs Storybook in, relative to the workspace root: the project folder for the target
       * `@nx/storybook/plugin` infers, the workspace root for an executor target in `project.json`, and the `cwd` of a
       * `run-commands` target.
       */
      dir: string
    }

/**
 * Returns a whole number from 1 to 65535. Anything else gives `undefined`.
 */
function portOf(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 65535 ? value : undefined
}

/**
 * What `nxStartOf` reads of a package to find how Nx starts one of its Storybooks.
 */
export interface NxStartInput {
  /**
   * The package's parsed `project.json`, or `undefined` when it has none or it can't be read.
   */
  projectJson: unknown
  /**
   * The name its `package.json` gives, or `undefined` for none.
   */
  packageName: string | undefined
  /**
   * Whether the package holds a `package.json`.
   */
  hasManifest: boolean
  /**
   * The name of the package's folder.
   */
  folderName: string
  /**
   * The package's folder, relative to the workspace root.
   */
  packageDir: string
  /**
   * The Storybook's config folder, relative to the workspace root.
   */
  configDir: string
  /**
   * The name of the target `@nx/storybook/plugin` infers to serve a project's `.storybook`, or `undefined` when
   * `nx.json` doesn't use the plugin.
   */
  inferredTarget: string | undefined
  /**
   * The `targetDefaults` of the parsed `nx.json`, or `undefined` when it has none.
   */
  targetDefaults: unknown
}

/**
 * The plugin that infers Nx targets for each project with a `.storybook` folder.
 */
const nxStorybookPlugin = '@nx/storybook/plugin'

/**
 * Reads, from a parsed `nx.json`, the name of the target `@nx/storybook/plugin` infers to serve a Storybook: its
 * `serveStorybookTargetName` option, else `storybook`. The plugin is listed by name, or as `{ plugin, options }`.
 * Gives `undefined` when `nx.json` doesn't list it.
 */
export function nxStorybookPluginTargetOf(nxJson: unknown): string | undefined {
  const plugins = isJsonObject(nxJson) && Array.isArray(nxJson.plugins) ? nxJson.plugins : []
  const entry = plugins.find(
    (plugin) => plugin === nxStorybookPlugin || (isJsonObject(plugin) && plugin.plugin === nxStorybookPlugin),
  )

  if (entry === undefined) {
    return undefined
  }

  const options = isJsonObject(entry) && isJsonObject(entry.options) ? entry.options : {}

  return nonEmptyTextOf(options.serveStorybookTargetName) ?? 'storybook'
}

/**
 * Returns the `name` of a parsed `project.json`, or `undefined` when it names none.
 */
export function nxProjectNameOf(projectJson: unknown): string | undefined {
  return isJsonObject(projectJson) ? nonEmptyTextOf(projectJson.name) : undefined
}

/**
 * The executors that run a target's shell commands.
 */
const runCommandsExecutors = new Set(['nx:run-commands', '@nx/workspace:run-commands', '@nrwl/workspace:run-commands'])

/**
 * Returns a `project.json` target with the `targetDefaults` entry of its name merged under it, as Nx reads it: the
 * target's own fields and options win. A target naming another executor than its defaults takes none of them.
 */
function withTargetDefaults(target: Record<string, unknown>, defaults: unknown): Record<string, unknown> {
  if (!isJsonObject(defaults) || (target.executor !== undefined && target.executor !== defaults.executor)) {
    return target
  }

  const options = {
    ...(isJsonObject(defaults.options) ? defaults.options : {}),
    ...(isJsonObject(target.options) ? target.options : {}),
  }

  return { ...defaults, ...target, options }
}

/**
 * Returns the text of an option Nx passes on as a command-line value: a string, number or boolean.
 */
function optionTextOf(value: unknown): string | undefined {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
    ? String(value)
    : undefined
}

/**
 * Returns the commands a `run-commands` target runs, or none for a target with another executor: its `command`, or
 * its `options.command`, or each of its `options.commands`. Each `{args.<option>}` takes the option's value, and the
 * target's `port` and `config-dir` options follow as flags, as Nx passes them on.
 */
function runCommandsOf(target: Record<string, unknown>, options: Record<string, unknown>): string[] {
  const command = target.command ?? options.command
  const isRunCommands =
    typeof target.executor === 'string' ? runCommandsExecutors.has(target.executor) : command !== undefined

  if (!isRunCommands) {
    return []
  }

  const listed = Array.isArray(options.commands)
    ? options.commands.map((entry) => (isJsonObject(entry) ? entry.command : entry))
    : [command]
  const flags = (['port', 'config-dir'] as const).flatMap((name) => {
    const value = optionTextOf(options[name])

    return value === undefined || options.forwardAllArgs === false ? [] : [`--${name}=${value}`]
  })

  return listed
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) =>
      [
        entry.replace(/\{args\.([\w-]+)\}/g, (match, name: string) => optionTextOf(options[name]) ?? match),
        ...flags,
      ].join(' '),
    )
}

/**
 * Returns the folder a `run-commands` target runs in, relative to the workspace root: its `cwd` option, with
 * `{projectRoot}` and `{workspaceRoot}` filled in, else the workspace root.
 */
function runCommandsDirOf(options: Record<string, unknown>, packageDir: string): string {
  const cwd = typeof options.cwd === 'string' ? options.cwd : '.'

  return tidyFolder(cwd.replaceAll('{projectRoot}', packageDir).replaceAll('{workspaceRoot}', '.'))
}

/**
 * Returns how one `project.json` target, merged with its `targetDefaults`, starts the Storybook in `configDir`, or
 * `undefined` when it doesn't.
 *
 * - A `run-commands` target starts the config folder its `storybook dev` call names, relative to its `cwd`. Its port
 *   is the call's.
 * - The `storybook` target with another executor starts the config folder its `configDir` option names, relative to the
 *   workspace root as Nx reads it, else the package's `.storybook`. Its port is its `port` option.
 */
function targetStartOf(
  name: string,
  target: Record<string, unknown>,
  { packageDir, configDir }: Pick<NxStartInput, 'packageDir' | 'configDir'>,
  project: string,
): Extract<StorybookStart, { kind: 'nx' }> | undefined {
  const options = isJsonObject(target.options) ? target.options : {}
  const commands = runCommandsOf(target, options)

  if (commands.length > 0) {
    const dir = runCommandsDirOf(options, packageDir)
    const call = storybookCallsOf(Object.fromEntries(commands.entries())).find(
      (found) => found.subcommand === 'dev' && tidyFolder(posix.join(dir, callConfigDir(found))) === configDir,
    )

    return call === undefined ? undefined : { kind: 'nx', project, target: name, port: call.port, dir }
  }

  const served =
    typeof options.configDir === 'string' ? tidyFolder(options.configDir) : posix.join(packageDir, defaultConfigDir)

  return name === 'storybook' && served === configDir
    ? { kind: 'nx', project, target: name, port: portOf(options.port), dir: '.' }
    : undefined
}

/**
 * Finds the target in `project.json` that starts the Storybook in `configDir`, as `targetStartOf` reads each: the
 * `storybook` target first, then the others in order.
 */
function projectJsonStartOf(input: NxStartInput, project: string): Extract<StorybookStart, { kind: 'nx' }> | undefined {
  const { projectJson, targetDefaults } = input
  const targets = isJsonObject(projectJson) && isJsonObject(projectJson.targets) ? projectJson.targets : {}
  const names = Object.keys(targets).sort((a, b) => Number(b === 'storybook') - Number(a === 'storybook'))

  for (const name of names) {
    const own = targets[name]
    const target = isJsonObject(own)
      ? withTargetDefaults(own, isJsonObject(targetDefaults) ? targetDefaults[name] : undefined)
      : undefined
    const start = target === undefined ? undefined : targetStartOf(name, target, input, project)

    if (start !== undefined) {
      return start
    }
  }

  return undefined
}

/**
 * Finds how Nx starts the Storybook in a package's config folder. Nx's project is `project.json`'s `name`, else the
 * `package.json`'s, else the folder's name.
 *
 * - A target in `project.json` that starts it, as `projectJsonStartOf` finds.
 * - Else, with `@nx/storybook/plugin` in `nx.json`, the target it infers starts the `.storybook` of a package that
 *   holds a `project.json` or a `package.json`. It sets no port.
 *
 * Gives `undefined` when neither starts it.
 */
export function nxStartOf(input: NxStartInput): StorybookStart | undefined {
  const { projectJson, packageName, hasManifest, folderName, packageDir, configDir, inferredTarget } = input
  const project = nxProjectNameOf(projectJson) ?? packageName ?? folderName
  const ownTarget = projectJsonStartOf(input, project)

  if (ownTarget !== undefined) {
    return ownTarget
  }

  const isProject = isJsonObject(projectJson) || hasManifest

  return inferredTarget !== undefined && isProject && configDir === posix.join(packageDir, defaultConfigDir)
    ? { kind: 'nx', project, target: inferredTarget, port: undefined, dir: packageDir }
    : undefined
}

/**
 * Returns the absolute folder a Storybook runs in, which `index.json`'s `importPath`s are relative to: the folder its
 * Nx target runs Storybook in, else its package folder.
 */
export function runDirOf(
  storybook: {
    /**
     * The absolute folder of the Storybook's package.
     */
    packageDir: string
    /**
     * How the Storybook starts, or `undefined` when nothing found does.
     */
    start: StorybookStart | undefined
  },
  root: string,
): string {
  return storybook.start?.kind === 'nx' ? join(root, storybook.start.dir) : storybook.packageDir
}

/**
 * Returns the port a Storybook's start sets: its script call's, or its Nx target's. `undefined` when it sets none, or
 * there's no start.
 */
export function portOfStart(start: StorybookStart | undefined): number | undefined {
  return start?.kind === 'script' ? start.call.port : start?.port
}

/**
 * The workspace a start command runs in: its root, and the packages the package manager runs scripts of itself.
 */
export interface StartWorkspace {
  /**
   * The absolute workspace root, where the command runs.
   */
  root: string
  /**
   * The package folders, relative to the root, that the package manager's own list names: `pnpm-workspace.yaml` for
   * pnpm, `package.json#workspaces` for npm, Yarn and Bun. It can run their scripts from the root.
   */
  listedPackageDirs: readonly string[]
  /**
   * Whether Yarn is Yarn 2 or later, which runs a binary differently.
   */
  yarnBerry: boolean
}

/**
 * Returns the workspace a project's start commands run in, under `packageManager`: its root, and the packages that
 * package manager's own list names. A package only Nx, Lerna or Rush finds isn't one of them.
 */
export function startWorkspaceOf(
  project: {
    /**
     * The absolute workspace root.
     */
    root: string
    /**
     * Whether the root shows Yarn 2 or later.
     */
    yarnBerry: boolean
    /**
     * The workspace, with the lists of packages its root holds that a package manager reads.
     */
    workspace: Pick<Workspace, 'packageManagerLists'>
  },
  packageManager: PackageManager,
): StartWorkspace {
  return {
    root: project.root,
    listedPackageDirs: packageManagerListOf(project.workspace.packageManagerLists, packageManager) ?? [],
    yarnBerry: project.yarnBerry,
  }
}

/**
 * Returns the command that runs a Storybook's start script from the workspace root. A root script runs as is. Another
 * package's runs through the package manager's workspace support, when its own list names the package and it can pick
 * the package. Else the command goes into the package's folder first.
 */
function scriptStartCommandOf(
  start: Extract<StorybookStart, { kind: 'script' }>,
  packageManager: PackageManager,
  { root, listedPackageDirs }: StartWorkspace,
): string {
  const { call, packageDir, packageName } = start

  if (packageDir === root) {
    return runScriptCommandOf(packageManager, call.script)
  }

  const dir = relativePathOf(root, packageDir)
  const throughWorkspace = listedPackageDirs.includes(dir)
    ? runPackageScriptCommandOf(packageManager, call.script, { dir, name: packageName })
    : undefined

  return throughWorkspace ?? commandInFolderOf(root, packageDir, runScriptCommandOf(packageManager, call.script))
}

/**
 * Returns the command that starts a Storybook from the workspace root, as shown to the user: the package manager
 * running its script, or `nx run <project>:<target>` through the package manager's runner.
 */
export function startCommandOf(
  start: StorybookStart,
  packageManager: PackageManager,
  workspace: StartWorkspace,
): string {
  if (start.kind === 'script') {
    return scriptStartCommandOf(start, packageManager, workspace)
  }

  return commandLineOf(nxCommandOf(packageManager, ['run', `${start.project}:${start.target}`], workspace.yarnBerry))
}

/**
 * Returns the command that starts a Storybook no script or Nx target starts, from the workspace root: `storybook dev`
 * on `port` in its package's folder, where its package manager finds the `storybook` binary its package depends on,
 * with `-c` when its config folder isn't `.storybook`. Yarn 2 or later runs a binary the package gets only through
 * another dependency by its path in `node_modules/.bin`.
 */
export function storybookDevCommandOf(
  storybook: {
    /**
     * The config folder, relative to the workspace root.
     */
    configDir: string
    /**
     * The absolute folder of the Storybook's package.
     */
    packageDir: string
    /**
     * The absolute path of the `storybook` binary the package gets only through another dependency, if any.
     */
    undeclaredStorybookBin?: string | undefined
  },
  port: number | string,
  packageManager: PackageManager,
  { root, yarnBerry }: Pick<StartWorkspace, 'root' | 'yarnBerry'>,
): string {
  const configDir = relativePathOf(storybook.packageDir, join(root, storybook.configDir))
  const configArgs = configDir === defaultConfigDir ? [] : ['-c', configDir]
  const { packageDir, undeclaredStorybookBin } = storybook
  const undeclaredBin =
    undeclaredStorybookBin === undefined ? undefined : relativePathOf(packageDir, undeclaredStorybookBin)
  const command = storybookCommandOf(
    packageManager,
    ['dev', '-p', String(port), ...configArgs],
    yarnBerry,
    undeclaredBin,
  )

  return commandInFolderOf(root, storybook.packageDir, commandLineOf(command))
}
