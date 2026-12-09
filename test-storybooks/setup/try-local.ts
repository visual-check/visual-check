// Tries this checkout's packages in another project, the way a user would, before they're on npm. It builds and packs
// the packages of the checkout it's in (a worktree included, with its uncommitted changes), each but the browser's at a
// version of this try's own, such as `0.1.0-local.20261123153045`, so no package manager takes them for an earlier
// try's build. It serves them from a registry on 127.0.0.1, named for the `@visual-check` scope through the environment,
// so no `.npmrc` changes. A project that lists `@visual-check/*` packages already gets each pointed at the try's version
// in every `package.json` and installs them. Then the try runs `init` through `pnpm dlx` in the project. With no
// `--image`, the config names no image when the browser package names a published one, so the CLI pulls that, and on a
// branch whose browser package isn't published yet, the try adds the image CI builds. `--image` names another.
//
// The project must be in a git repo with nothing uncommitted. `--restore` brings it back: it resets the repo to the
// commit it was on, removes every file the try added, `.visual-check/` folders included, and installs again.
//
//   pnpm try-local <project> [--yes] [--image <image>]
//   pnpm try-local --restore <project>
import { spawn, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import {
  type BrowserImage,
  configNamesImage,
  configWithImage,
  type ImagePlan,
  imagePlanOf,
  localVersionOf,
  manifestWithVersions,
  type PackedManifest,
  packageJsonWithVersions,
  packedPackages,
  startRegistry,
  type Tarball,
} from './local-packages.ts'

/**
 * What the try records in the project's git folder, for `--restore`.
 */
interface TryRecord {
  /**
   * The commit the project's repo was on.
   */
  head: string
}

/**
 * The repo's root: the checkout this script is in, which may be a worktree.
 */
const repoRoot = join(import.meta.dirname, '..', '..')

/**
 * The packed package that keeps its version: the CLI only takes a plain release of a major its peer range names.
 */
const browserPackage = '@visual-check/chromium'

/**
 * The file in the project's git folder that holds the record.
 */
const recordName = 'visual-check-try-local.json'

/**
 * Each lockfile, and the package manager that installs from it.
 */
const lockfiles = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['package-lock.json', 'npm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
] as const

/**
 * How to run the script.
 */
const usage = [
  'Usage: pnpm try-local <project> [--yes] [--image <image>]',
  '       pnpm try-local --restore <project>',
].join('\n')

/**
 * Where the project installs: the folder of the lockfile nearest to it, and the package manager of that lockfile.
 */
interface Installer {
  /**
   * The folder of the lockfile.
   */
  folder: string
  /**
   * The package manager that installs from it, such as `pnpm`.
   */
  packageManager: string
}

/**
 * A `package.json` of the project's that lists packages the try packed.
 */
interface PinnedPackageJson {
  /**
   * Its path.
   */
  path: string
  /**
   * Its text with each of those packages at the try's version.
   */
  text: string
}

/**
 * How the try installs its packages in a project that lists them already.
 */
interface Pins {
  /**
   * Where the project installs.
   */
  installer: Installer
  /**
   * Each `package.json` that lists them.
   */
  packageJsons: PinnedPackageJson[]
}

/**
 * A problem that stops the script, which it prints before exiting 1.
 */
class StopError extends Error {}

/**
 * Stops the script with the message.
 *
 * @throws {StopError} Always.
 */
function fail(message: string): never {
  throw new StopError(message)
}

/**
 * Runs a command with its output shown, or only its errors when `quiet`.
 *
 * @throws {StopError} When it fails.
 */
function run(command: string, args: readonly string[], cwd: string, quiet = false): void {
  const result = spawnSync(command, args, { cwd, stdio: ['inherit', quiet ? 'ignore' : 'inherit', 'inherit'] })

  if (result.status !== 0) {
    fail(`${[command, ...args].join(' ')} failed in ${cwd}${result.error ? `: ${result.error.message}` : '.'}`)
  }
}

/**
 * Runs git in `cwd` and gives its output, trimmed, or `undefined` when it fails.
 */
function gitOutput(cwd: string, args: readonly string[]): string | undefined {
  const result = spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' })

  return result.status === 0 ? result.stdout.trim() : undefined
}

/**
 * Gives the root of the project's git repo.
 *
 * @throws {StopError} When the project isn't in one.
 */
function repoTopOf(project: string): string {
  return (
    gitOutput(project, ['rev-parse', '--show-toplevel']) ??
    fail(`${project} isn't in a git repo, so the try couldn't be undone.`)
  )
}

/**
 * Gives the path of the record in the project's git folder.
 */
function recordPathOf(project: string): string {
  return gitOutput(project, ['rev-parse', '--path-format=absolute', '--git-path', recordName]) ?? fail(usage)
}

/**
 * Packs each package a project installs into `destination`, and reads what it packed.
 */
function packPackages(destination: string): Tarball[] {
  for (const folder of packedPackages) {
    run('pnpm', ['pack', '--pack-destination', destination], join(repoRoot, 'packages', folder), true)
  }

  return readdirSync(destination)
    .filter((file) => file.endsWith('.tgz'))
    .map((file) => {
      const path = join(destination, file)
      const manifest = spawnSync('tar', ['-xzOf', path, 'package/package.json'], { encoding: 'utf8' }).stdout

      return { manifest: JSON.parse(manifest) as PackedManifest, path }
    })
}

/**
 * Rewrites the tarball's `package.json` to the manifest, through a folder of its own in `folder`, and saves it as
 * `<name>-<version>.tgz` there. Gives the new tarball.
 */
function rewriteTarball({ path }: Tarball, manifest: PackedManifest, folder: string): Tarball {
  const unpacked = mkdtempSync(join(folder, 'unpacked-'))
  const rewrittenPath = join(folder, `${manifest.name.replace('@', '').replace('/', '-')}-${manifest.version}.tgz`)
  // Keeps macOS's tar from adding `._` files of extended attributes.
  const environment = { ...process.env, COPYFILE_DISABLE: '1' }

  run('tar', ['-xzf', path, '-C', unpacked], folder)
  writeFileSync(join(unpacked, 'package', 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`)

  const result = spawnSync('tar', ['-czf', rewrittenPath, '-C', unpacked, 'package'], { env: environment })

  if (result.status !== 0) {
    fail(`Couldn't repack ${basename(path)}: ${result.stderr?.toString().trim()}`)
  }

  rmSync(unpacked, { recursive: true, force: true })

  return { manifest, path: rewrittenPath }
}

/**
 * Gives every packed package but the browser's a version of this try's own, in `folder`, and points each dependency
 * between them at it, so no package manager can take them for an earlier try's build of the same version. The
 * checkout's `package.json` files don't change.
 */
function withLocalVersions(tarballs: readonly Tarball[], folder: string): Tarball[] {
  const now = new Date()
  const versions = new Map(
    tarballs
      .filter(({ manifest }) => manifest.name !== browserPackage)
      .map(({ manifest }) => [manifest.name, localVersionOf(manifest.version, now)]),
  )

  mkdirSync(folder, { recursive: true })

  return tarballs.map((tarball) => rewriteTarball(tarball, manifestWithVersions(tarball.manifest, versions), folder))
}

/**
 * Gives the environment the project's commands run in: the registry named for the `@visual-check` scope, pnpm's package
 * cache of its own in `folder`, and no `CI`.
 */
function registryEnvironmentOf(registryUrl: string, folder: string): NodeJS.ProcessEnv {
  const environment: NodeJS.ProcessEnv = {
    ...process.env,
    'npm_config_@visual-check:registry': `${registryUrl}/`,
    npm_config_cache_dir: join(folder, 'cache'),
  }

  delete environment.CI

  return environment
}

/**
 * Gives the path of each `package.json` git tracks in `folder` and below it.
 */
function trackedPackageJsonsOf(folder: string): string[] {
  const args = ['-C', folder, 'ls-files', '-z', '--', 'package.json', ':(glob)**/package.json']
  const output = spawnSync('git', args, { encoding: 'utf8' }).stdout ?? ''

  return [...new Set(output.split('\0').filter((path) => path !== ''))].map((path) => join(folder, path))
}

/**
 * Gives each `package.json` git tracks in `folder` and below it that lists a package in `versions`, with each at that
 * version.
 */
function pinnedPackageJsonsOf(folder: string, versions: ReadonlyMap<string, string>): PinnedPackageJson[] {
  return trackedPackageJsonsOf(folder).flatMap((path) => {
    const text = packageJsonWithVersions(readFileSync(path, 'utf8'), versions)

    return text === undefined ? [] : [{ path, text }]
  })
}

/**
 * Gives how the try installs the packed packages when the project lists any of them already: each `package.json`
 * where its lockfile is, or below it, that lists one, with each at the packed version. Gives `undefined` for a project
 * that lists none, or has no lockfile, so it has installed nothing: `init` sets it up.
 */
function pinsOf(project: string, top: string, tarballs: readonly Tarball[]): Pins | undefined {
  const installer = nearestLockfileOf(project, top)

  if (installer === undefined) {
    return undefined
  }

  const versions = new Map(tarballs.map(({ manifest }) => [manifest.name, manifest.version]))
  const packageJsons = pinnedPackageJsonsOf(installer.folder, versions)

  return packageJsons.length === 0 ? undefined : { installer, packageJsons }
}

/**
 * Runs a command of the project's, in the registry's environment, without blocking the script, which serves the
 * registry. Gives its exit code. A Ctrl-C reaches the command too, so the script waits for it to end.
 */
function runServed(command: string, args: readonly string[], cwd: string, environment: NodeJS.ProcessEnv) {
  const child = spawn(command, args, { cwd, stdio: 'inherit', env: environment })
  const waitForCommand = () => undefined

  process.on('SIGINT', waitForCommand)

  return new Promise<number>((resolveExit) => {
    child.on('error', (error) => {
      console.error(error.message)
      resolveExit(127)
    })
    child.on('close', (code) => {
      process.off('SIGINT', waitForCommand)
      resolveExit(code ?? 130)
    })
  })
}

/**
 * Points each `package.json` at the try's versions and installs them from the registry. Gives the install's exit code.
 */
function installPins({ installer, packageJsons }: Pins, environment: NodeJS.ProcessEnv): Promise<number> {
  const { folder, packageManager } = installer

  console.log(`The project lists visual-check's packages. Installing the try's versions with ${packageManager}:`)

  for (const { path, text } of packageJsons) {
    writeFileSync(path, text)
    console.log(`  ${relative(folder, path)}`)
  }

  // pnpm drops the prerelease from a peer range it installs itself, so it would look for the addon's CLI peer at a
  // plain version the registry doesn't have. The lockfile keeps the peers it installed before.
  const args = packageManager === 'pnpm' ? ['install', '--config.auto-install-peers=false'] : ['install']

  return runServed(packageManager, args, folder, environment)
}

/**
 * Runs `init` through `pnpm dlx` in the project, at the packed CLI's version, in the registry's environment. Gives its
 * exit code.
 */
function runInit(project: string, cliVersion: string, environment: NodeJS.ProcessEnv, yes: boolean) {
  const args = ['dlx', `@visual-check/cli@${cliVersion}`, 'init', ...(yes ? ['--yes'] : [])]

  return runServed('pnpm', args, project, environment)
}

/**
 * Gives the config at `path` with the image added, or `undefined` when there's no config, it names an image already,
 * or it doesn't end as `init` writes it.
 */
function configWithImageAt(path: string, image: string): string | undefined {
  if (!existsSync(path)) {
    return undefined
  }

  const config = readFileSync(path, 'utf8')

  return configNamesImage(config) ? undefined : configWithImage(config, image)
}

/**
 * Says what happens when Docker doesn't have the image: the CLI pulls a pullable one, and another needs a build.
 */
function hintImageBuild(image: string, pullable: boolean): void {
  if (spawnSync('docker', ['image', 'inspect', image], { stdio: 'ignore' }).status === 0) {
    return
  }

  if (pullable) {
    console.log(`Docker has no ${image} image yet. The CLI pulls it on its first run.`)

    return
  }

  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'

  console.log(
    `Docker has no ${image} image. Build it from ${repoRoot}:\n` +
      `  packages/chromium/image/build.sh ${arch} --output type=docker,name=${image}`,
  )
}

/**
 * Gives the image this checkout's browser package names.
 */
function browserImageOf(): BrowserImage {
  const path = join(repoRoot, 'packages', 'chromium', 'chromium.json')

  return (JSON.parse(readFileSync(path, 'utf8')) as { image: BrowserImage }).image
}

/**
 * Says which image the CLI runs when the try leaves it to the browser package: one the config at `path` names already,
 * as in a project that used visual-check before, or else the browser package's.
 */
function sayPackageImage(path: string, reference: string): void {
  const namesImage = existsSync(path) && configNamesImage(readFileSync(path, 'utf8'))

  console.log(
    namesImage
      ? `\nThe config names an image already, so the CLI runs that rather than the browser package's image, ${reference}.`
      : `\nThe config names no image, so the CLI pulls the browser package's image, ${reference}.`,
  )
}

/**
 * Returns the path of the config `init` wrote in `project`: `visual-check.config.js` in a JavaScript project, else
 * `visual-check.config.ts`.
 */
function initConfigPathIn(project: string): string {
  const javaScript = join(project, 'visual-check.config.js')

  return existsSync(javaScript) ? javaScript : join(project, 'visual-check.config.ts')
}

/**
 * Leaves the image to the browser package, or adds the plan's image to the config `init` wrote and says how Docker gets
 * it when Docker doesn't have it.
 */
function useImage(project: string, plan: ImagePlan): void {
  const path = initConfigPathIn(project)

  if (plan.kind === 'package') {
    sayPackageImage(path, plan.reference)

    return
  }

  const { image, pullable } = plan
  const withImage = configWithImageAt(path, image)

  if (withImage === undefined) {
    console.log(`\nThe config got no image. Name '${image}' under image in it, unless it names one already.`)
  } else {
    writeFileSync(path, withImage)
    console.log(`\nThe config names the image ${image}.`)
  }

  hintImageBuild(image, pullable)
}

/**
 * Checks the project can be tried: it has a `package.json`, wasn't tried already, and its repo has nothing
 * uncommitted, so `--restore` can bring it back.
 *
 * @throws {StopError} When it can't.
 */
function checkCanTry(project: string, top: string, recordPath: string): void {
  if (!existsSync(join(project, 'package.json'))) {
    fail(`${project} has no package.json.`)
  }

  if (existsSync(recordPath)) {
    fail(`try-local already ran in ${top}. Run pnpm try-local --restore ${project} first.`)
  }

  if (gitOutput(top, ['status', '--porcelain']) !== '') {
    fail(`${top} has uncommitted changes. Commit or stash them first, so --restore can bring the project back.`)
  }
}

/**
 * Installs the try's versions when the project lists them already, then runs `init`. Gives the exit code of the first
 * that fails, or 0.
 */
async function installAndInit(
  project: string,
  pins: Pins | undefined,
  cliVersion: string,
  environment: NodeJS.ProcessEnv,
  yes: boolean,
): Promise<number> {
  const installCode = pins === undefined ? 0 : await installPins(pins, environment)

  return installCode !== 0 ? installCode : await runInit(project, cliVersion, environment, yes)
}

/**
 * Packs the packages into `folder`, each but the browser's at a version of this try's own, serves them, records the
 * project's commit, installs them when the project lists them already, and runs `init`. Gives its exit code.
 */
async function initFromTarballs(
  project: string,
  top: string,
  recordPath: string,
  folder: string,
  yes: boolean,
): Promise<number> {
  const tarballs = withLocalVersions(packPackages(join(folder, 'packed')), join(folder, 'tarballs'))
  const cli = tarballs.find(({ manifest }) => manifest.name === '@visual-check/cli') ?? fail('No CLI was packed.')
  const pins = pinsOf(project, top, tarballs)
  const record: TryRecord = { head: gitOutput(top, ['rev-parse', 'HEAD']) ?? fail(`${top} has no commit.`) }
  const registry = await startRegistry(tarballs)
  const environment = registryEnvironmentOf(registry.url, folder)

  writeFileSync(recordPath, `${JSON.stringify(record)}\n`)

  try {
    return await installAndInit(project, pins, cli.manifest.version, environment, yes)
  } finally {
    await registry.stop()
  }
}

/**
 * Builds and packs this checkout's packages, serves them, and runs `init` in the project. Records the project's commit
 * first, so `--restore` can bring it back.
 */
async function tryLocal(project: string, image: string | undefined, yes: boolean): Promise<void> {
  const top = repoTopOf(project)
  const recordPath = recordPathOf(project)

  checkCanTry(project, top, recordPath)
  console.log(`Building visual-check from ${gitOutput(repoRoot, ['rev-parse', '--abbrev-ref', 'HEAD'])} at ${repoRoot}`)
  run('pnpm', ['turbo', 'run', 'build', '--filter=@visual-check/test-setup^...', '--output-logs=errors-only'], repoRoot)

  const folder = mkdtempSync(join(tmpdir(), 'visual-check-try-local-'))

  try {
    const exitCode = await initFromTarballs(project, top, recordPath, folder, yes)

    if (exitCode === 0) {
      useImage(project, imagePlanOf(image, browserImageOf()))
    } else {
      process.exitCode = exitCode
    }

    console.log(`\nWhen you're done, bring the project back with:\n  pnpm try-local --restore ${project}`)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

/**
 * Gives the project's folder and each folder above it, up to the repo's root.
 */
function foldersUpTo(project: string, top: string): string[] {
  const parts = relative(top, project)
    .split(sep)
    .filter((part) => part !== '')

  return [...parts.map((_, index) => join(top, ...parts.slice(0, parts.length - index))), top]
}

/**
 * Gives the folder nearest to the project, up to the repo's root, that holds a lockfile, and the package manager of
 * that lockfile. Gives `undefined` when there's none.
 */
function nearestLockfileOf(project: string, top: string): Installer | undefined {
  for (const folder of foldersUpTo(project, top)) {
    const lockfile = lockfiles.find(([name]) => existsSync(join(folder, name)))

    if (lockfile !== undefined) {
      return { folder, packageManager: lockfile[1] }
    }
  }

  return undefined
}

/**
 * Installs again with the package manager whose lockfile is nearest to the project.
 */
function installAgain(project: string, top: string): void {
  const lockfile = nearestLockfileOf(project, top)

  if (lockfile === undefined) {
    console.log('No lockfile was found, so node_modules is as the try left it.')
  } else {
    run(lockfile.packageManager, ['install'], lockfile.folder)
  }
}

/**
 * Brings the project's repo back to the commit it was on before the try: drops every change, removes every file the
 * try added, `.visual-check/` folders included, and installs again.
 */
function restore(project: string): void {
  const top = repoTopOf(project)
  const recordPath = recordPathOf(project)

  if (!existsSync(recordPath)) {
    fail(`try-local has nothing to restore in ${top}.`)
  }

  const { head } = JSON.parse(readFileSync(recordPath, 'utf8')) as TryRecord

  if (gitOutput(top, ['rev-parse', 'HEAD']) !== head) {
    fail(`${top} is no longer on ${head}, where the try started. Reset it yourself, then delete ${recordPath}.`)
  }

  run('git', ['reset', '--hard', '--quiet'], top)
  run('git', ['clean', '-fd'], top)
  run('git', ['clean', '-fdx', '--', ':(glob)**/.visual-check/**'], top)
  installAgain(project, top)
  rmSync(recordPath)
  console.log(`\n${top} is back on ${head}.`)
}

/**
 * Reads the arguments.
 *
 * @throws {StopError} When there isn't exactly one project.
 */
function argumentsOf() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { restore: { type: 'boolean' }, yes: { type: 'boolean' }, image: { type: 'string' } },
  })
  const [target, ...others] = positionals

  if (target === undefined || others.length > 0) {
    fail(usage)
  }

  return { target, ...values }
}

/**
 * Gives the project's real path. pnpm runs the script from the repo root, so a relative path is taken from
 * `INIT_CWD`, where pnpm was called.
 *
 * @throws {StopError} When there's no such folder.
 */
function projectOf(target: string): string {
  // biome-ignore lint/suspicious/noUndeclaredEnvVars: pnpm runs this script, not Turbo.
  const project = resolve(process.env.INIT_CWD ?? process.cwd(), target)

  return existsSync(project) ? realpathSync(project) : fail(`${project} doesn't exist.`)
}

/**
 * Tries the packages in the project, or restores it.
 */
async function main(): Promise<void> {
  const { target, restore: restoring, yes, image } = argumentsOf()
  const project = projectOf(target)

  if (restoring === true) {
    restore(project)
  } else {
    await tryLocal(project, image, yes === true)
  }
}

try {
  await main()
} catch (error) {
  if (!(error instanceof StopError)) {
    throw error
  }

  console.error(error.message)
  process.exitCode = 1
}
