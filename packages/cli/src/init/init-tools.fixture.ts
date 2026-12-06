import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { NextSteps } from './closing-message.js'
import { listProjectFiles, mainFileIn } from './find-storybooks.js'
import { defaultsPrompter } from './prompter.js'
import type { RunCommand } from './run-command.js'
import type { InitTools } from './run-init.js'
import type { SetupProgress, StepOutcome } from './setup-progress.js'
import type { UnfollowedImport } from './unfollowed-imports.js'

/**
 * The CLI's own `package.json`: its version and the browser package's peer range.
 */
const cliManifest = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
  version: string
  peerDependencies: { '@visual-check/chromium': string }
}

/**
 * The version of the CLI under test.
 */
export const cliVersion = cliManifest.version

/**
 * The browser package's range the CLI takes.
 *
 * @public
 */
export const browserRange = cliManifest.peerDependencies['@visual-check/chromium']

/**
 * The version of the workspace's browser package, which stands in for the one a published CLI names in its
 * `devDependencies`.
 */
export const browserVersion = (
  JSON.parse(readFileSync(new URL('../../../chromium/package.json', import.meta.url), 'utf8')) as { version: string }
).version

/**
 * The packages `init` adds at exact versions to a project that lists none of them and gets no addon, under pnpm.
 */
export const pnpmAddWithoutAddon = {
  command: 'pnpm',
  args: [
    'add',
    '--save-dev',
    '--save-exact',
    `@visual-check/cli@${cliVersion}`,
    `@visual-check/storybook@${cliVersion}`,
  ],
}

/**
 * The packages `init` adds at exact versions to a project that lists none of them, the addon included, under pnpm.
 *
 * @public
 */
export const pnpmAdd = {
  command: 'pnpm',
  args: [...pnpmAddWithoutAddon.args, `@visual-check/storybook-addon@${cliVersion}`],
}

/**
 * The command that adds the browser package at its exact version to a project that doesn't list it, under pnpm, in an
 * add of its own after the other root packages.
 *
 * @public
 */
export const pnpmAddBrowser = {
  command: 'pnpm',
  args: ['add', '--save-dev', '--save-exact', `@visual-check/chromium@${browserVersion}`],
}

/**
 * The command that adds the addon to the `.storybook` Storybook, under pnpm, once the add command has installed it.
 */
export const pnpmAddon = {
  command: 'pnpm',
  args: ['exec', 'storybook', 'add', `@visual-check/storybook-addon@${cliVersion}`, '--yes', '--skip-install'],
}

/**
 * The `visual-check.ts` `init` writes in each config folder.
 */
export const modesFile = `import { defineVisualCheck } from '@visual-check/storybook'

// To set options for every story, spread visualCheck into the parameters in your preview file:
//   import { visualCheck } from './visual-check'
//   parameters: { ...visualCheck({}) },
export const visualCheck = defineVisualCheck({
  modes: {
    // Each mode a story lists adds one snapshot besides its default capture. For example:
    // mobile: { viewport: { width: 375, height: 667, deviceScaleFactor: 2, touch: true } },
  },
})
`

/**
 * The `.gitignore` `init` writes in each `.visual-check/` folder.
 */
export const gitignore = '/*\n!/baselines/\n!/.gitignore\n'

/**
 * The closing message for the one Storybook of the pnpm project, which has no baselines yet.
 *
 * @public
 */
export const pnpmClosingMessage = `visual-check is set up. Next:
  1. pnpm run storybook       Start Storybook, and keep it running
  2. pnpm run visual:update   Write the first baselines
  3. pnpm run visual:check    Check the stories against the baselines
  4. Commit the changes, baselines included

To set options for every story, see .storybook/visual-check.ts.
To run visual-check in CI, see https://visual-check.vercel.app/docs/ci.
`

/**
 * What the one Storybook of the pnpm project, which has no baselines yet, is told to do next: the closing message as
 * data.
 *
 * @public
 */
export const pnpmNextSteps: NextSteps = {
  steps: [
    [{ command: 'pnpm run storybook', text: ['Start Storybook, and keep it running'] }],
    [{ command: 'pnpm run visual:update', text: ['Write the first baselines'] }],
    [{ command: 'pnpm run visual:check', text: ['Check the stories against the baselines'] }],
    [{ text: ['Commit the changes, baselines included'] }],
  ],
  runFrom: undefined,
  modesFiles: ['.storybook/visual-check.ts'],
  packageFolders: [],
  ciUrl: 'https://visual-check.vercel.app/docs/ci',
}

/**
 * A command a fake `RunCommand` was asked to run.
 */
interface RecordedCommand {
  /**
   * The program.
   */
  command: string
  /**
   * The arguments.
   */
  args: readonly string[]
  /**
   * The folder it ran in.
   */
  cwd: string
}

/**
 * A call the fake `SetupProgress` saw: `plan` with the titles, `start` with the title and the command, if any, `output`
 * with the text, or `end` with the outcome.
 */
export type ProgressCall =
  | readonly ['plan', readonly string[]]
  | readonly ['start', string, string?]
  | readonly ['output', string]
  | readonly ['end', StepOutcome]

/**
 * How the fakes behave.
 */
interface FakeBehaviour {
  /**
   * The exit code of each command in turn, 0 once they run out.
   */
  exitCodes?: readonly number[]
  /**
   * Whether a command that succeeds installs what it adds, as a package manager would: it lists each added
   * `@visual-check/*` package in the manifest's `devDependencies`, and puts a stand-in `@visual-check/cli` in
   * `node_modules` so a config can import it.
   */
  installs?: boolean
  /**
   * What the Docker probe rejects with. It resolves a running Linux engine when not given.
   */
  dockerError?: Error
  /**
   * What Fallow finds, or what it throws. Nothing when not given.
   */
  fallow?: UnfollowedImport[] | Error
  /**
   * The files the Storybooks' graph reaches, or what the search rejects with. It can't tell when not given.
   */
  storybookFiles?: ReadonlySet<string> | Error
}

/**
 * What the fakes saw during a run.
 */
interface FakeRecord {
  /**
   * The commands run, in order.
   */
  commands: RecordedCommand[]
  /**
   * The calls to the progress, in order.
   */
  progress: ProgressCall[]
  /**
   * How many times Docker was probed.
   */
  probes: number
  /**
   * The roots Fallow was asked about, in order.
   */
  fallowRoots: string[]
  /**
   * The calls asking which files the Storybooks' graph reaches, in order.
   */
  storybookFilesCalls: { root: string; storybooks: { dir: string; configDir: string }[] }[]
}

/**
 * Installs what a successful add command adds, the way a package manager would: lists each `@visual-check/*` package
 * of the command in the manifest's `devDependencies`, and puts a stand-in `@visual-check/cli` in `node_modules`.
 */
function install(args: readonly string[], cwd: string): void {
  const manifestPath = join(cwd, 'package.json')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { devDependencies?: Record<string, string> }
  const specs = args.filter((arg) => arg.startsWith('@visual-check/'))

  for (const spec of specs) {
    const at = spec.lastIndexOf('@')

    manifest.devDependencies = { ...manifest.devDependencies, [spec.slice(0, at)]: spec.slice(at + 1) }
  }

  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  if (specs.some((spec) => spec.startsWith('@visual-check/cli@'))) {
    const cliDir = join(cwd, 'node_modules', '@visual-check', 'cli')

    mkdirSync(cliDir, { recursive: true })
    writeFileSync(
      join(cliDir, 'package.json'),
      JSON.stringify({ name: '@visual-check/cli', type: 'module', exports: './index.js' }),
    )
    writeFileSync(join(cliDir, 'index.js'), 'export const defineConfig = (config) => config\n')
  }
}

/**
 * The line the fake `storybook add` appends to a config's `main.*` file to list the addon.
 *
 * @public
 */
export const storybookAddLine = "\nexport const addedAddon = '@visual-check/storybook-addon'\n"

/**
 * Gives the hint a successful `storybook add` gives for the main file at `path`, relative to where `init` runs.
 *
 * @public
 */
export function mainFileHintOf(path: string): string {
  return `hint: storybook add edited ${path}; check its formatting.`
}

/**
 * Lists the addon in the config's `main.*` file the way a successful `storybook add` would, when the command is one: in
 * the config folder `-c` names, relative to `cwd`, else `.storybook`. A config folder with no `main.*` file is left as
 * it is.
 *
 * @public
 */
export function addAddonToMainFile(args: readonly string[], cwd: string): void {
  if (!args.includes('storybook') || !args.includes('add')) {
    return
  }

  const configFlag = args.indexOf('-c')
  const mainFile = mainFileIn(join(cwd, configFlag === -1 ? '.storybook' : (args[configFlag + 1] ?? '')))

  if (mainFile !== undefined) {
    appendFileSync(mainFile, storybookAddLine)
  }
}

/**
 * Makes a `SetupProgress` that records each call, with the calls it recorded in order.
 */
export function recordingProgress(): { progress: SetupProgress; calls: ProgressCall[] } {
  const calls: ProgressCall[] = []
  const progress: SetupProgress = {
    plan: (titles) => {
      calls.push(['plan', titles])
    },
    start: (title, command) => {
      calls.push(command === undefined ? ['start', title] : ['start', title, command])
    },
    output: (text) => {
      calls.push(['output', text])
    },
    end: (outcome) => {
      calls.push(['end', outcome])
    },
  }

  return { progress, calls }
}

/**
 * Builds the tools of a run: `--yes`, no terminal, Node 22 on Linux, the real git file list, the defaults prompter, a
 * registry whose latest release is the CLI under test, and fakes for Docker, the commands and Fallow, behaving as `behaviour` says. A `storybook add` that succeeds lists the
 * addon in the config's `main.*` file. `overrides` replaces any of them. Gives the
 * tools with what the fakes see.
 *
 * @public
 */
export function toolsOf(
  overrides: Partial<InitTools> = {},
  behaviour: FakeBehaviour = {},
): { tools: InitTools; record: FakeRecord } {
  const recording = recordingProgress()
  const record: FakeRecord = {
    commands: [],
    progress: recording.calls,
    probes: 0,
    fallowRoots: [],
    storybookFilesCalls: [],
  }
  const runCommand: RunCommand = (command, args, cwd) => {
    const exitCode = behaviour.exitCodes?.[record.commands.length] ?? 0

    record.commands.push({ command, args, cwd })

    if (exitCode === 0) {
      addAddonToMainFile(args, cwd)
    }

    if (exitCode === 0 && behaviour.installs === true) {
      install(args, cwd)
    }

    return Promise.resolve(exitCode)
  }
  const tools: InitTools = {
    yes: true,
    interactive: false,
    nodeVersion: '22.23.1',
    os: 'linux',
    cliVersion,
    browserRange,
    browserVersion,
    probeDocker: () => {
      record.probes += 1

      return behaviour.dockerError === undefined
        ? Promise.resolve({ cpus: 4, memoryBytes: 2 ** 34, desktop: false })
        : Promise.reject(behaviour.dockerError)
    },
    findLatestRelease: async () => cliVersion,
    listFiles: listProjectFiles,
    runCommand,
    findUnfollowedImports: (root) => {
      record.fallowRoots.push(root)

      return behaviour.fallow instanceof Error
        ? Promise.reject(behaviour.fallow)
        : Promise.resolve(behaviour.fallow ?? [])
    },
    findStorybookFiles: (root, storybooks) => {
      record.storybookFilesCalls.push({ root, storybooks: [...storybooks] })

      return behaviour.storybookFiles instanceof Error
        ? Promise.reject(behaviour.storybookFiles)
        : Promise.resolve(behaviour.storybookFiles)
    },
    findIgnoredPaths: async () => [],
    prompter: defaultsPrompter(),
    progress: recording.progress,
    ...overrides,
  }

  return { tools, record }
}

/**
 * Lists the commands as run in `root`.
 */
export function commandsIn(root: string, ...commands: { command: string; args: string[] }[]): RecordedCommand[] {
  return commands.map((command) => ({ ...command, cwd: root }))
}
