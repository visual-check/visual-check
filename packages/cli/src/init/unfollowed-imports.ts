import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { listOf } from './list-of.js'
import { isJsonObject } from './package-manager.js'

/**
 * An import that the affected-stories graph can't follow: a package that isn't installed where it's imported, an
 * alias that nothing declares, or an installed package whose entry the graph can't find, such as a file a build
 * generates.
 */
export interface UnfollowedImport {
  /**
   * What the code imports, such as `leftpad` or `@/components/Button`.
   */
  specifier: string
  /**
   * The files that import it, relative to the project root, `/`-separated like the import graph's paths.
   */
  paths: string[]
  /**
   * `true` when the package it names is installed where it's imported, yet the graph can't resolve it, as when the
   * file the package points to is one a build generates.
   */
  installed?: boolean
}

/**
 * Finds the imports the affected-stories graph can't follow in the project at `root`. It throws when Fallow can't run.
 *
 * @public
 */
export type FindUnfollowedImports = (root: string) => Promise<UnfollowedImport[]>

/**
 * Finds the files the import graph of the Storybooks reaches in the project at `root`, walked forward from their stories
 * files and their config folder's `preview*` and `main*` files, whatever the case of those names, relative to the root,
 * `/`-separated. Gives `undefined` when it can't tell.
 *
 * @public
 */
export type FindStorybookFiles = (
  root: string,
  storybooks: readonly { dir: string; configDir: string }[],
) => Promise<ReadonlySet<string> | undefined>

/**
 * `execFile` that returns a promise.
 */
const execFileAsync = promisify(execFile)

/**
 * The most output Fallow may write, in bytes.
 */
const maxOutputBytes = 256 * 1024 * 1024

/**
 * The longest Fallow may run, in milliseconds.
 */
const timeoutMs = 120_000

/**
 * Tells whether the package `name` is installed where the file at `path` can import it.
 */
export type IsInstalled = (name: string, path: string) => boolean

/**
 * Gives a path Fallow wrote `/`-separated, as the import graph's paths are, whatever the platform's separator.
 */
function slashPathOf(path: string): string {
  return path.replaceAll('\\', '/')
}

/**
 * Reads the files from a list of the places a finding is imported, `/`-separated. A list that's empty or holds a place
 * without a path throws.
 */
function pathsOf(sites: unknown, finding: string): string[] {
  const paths = Array.isArray(sites) ? sites.map((site: unknown) => (isJsonObject(site) ? site.path : undefined)) : []

  if (paths.length === 0 || !paths.every((path) => typeof path === 'string')) {
    throw new Error(`Fallow's output holds ${finding} without the files that import it.`)
  }

  return paths.map(slashPathOf)
}

/**
 * Reads one entry of Fallow's `unlisted_dependencies` array, keeping the files where the package isn't installed. An
 * entry that isn't a package name with at least one importing file throws.
 */
function unlistedDependencyOf(entry: unknown, isInstalled: IsInstalled): UnfollowedImport {
  if (!isJsonObject(entry) || typeof entry.package_name !== 'string') {
    throw new Error("Fallow's output holds an unlisted dependency in a shape visual-check can't read.")
  }

  const name = entry.package_name
  const paths = pathsOf(entry.imported_from, 'an unlisted dependency').filter((path) => !isInstalled(name, path))

  return { specifier: name, paths }
}

/**
 * Gives the name of the package a specifier imports from: its first two segments when it's scoped, as `@s/b` of
 * `@s/b/c`, else its first, as `a` of `a/b`.
 */
export function packageNameOf(specifier: string): string {
  const segments = specifier.split('/')

  return segments.slice(0, specifier.startsWith('@') ? 2 : 1).join('/')
}

/**
 * Reads one entry of Fallow's `unresolved_imports` array as the specifier and the file that imports it, `/`-separated,
 * marked installed when the package it names is installed there. An entry without both throws.
 */
function unresolvedImportOf(entry: unknown, isInstalled: IsInstalled): UnfollowedImport {
  if (!isJsonObject(entry) || typeof entry.specifier !== 'string' || typeof entry.path !== 'string') {
    throw new Error("Fallow's output holds an unresolved import in a shape visual-check can't read.")
  }

  const path = slashPathOf(entry.path)
  const found = { specifier: entry.specifier, paths: [path] }

  return isInstalled(packageNameOf(entry.specifier), path) ? { ...found, installed: true } : found
}

/**
 * Tells whether a specifier names a file by its path, such as `./a.js` or `/src/a.js`, rather than a package or an
 * alias. A broken relative import is a typo the build reports, not a hole in the graph.
 */
function isPathSpecifier(specifier: string): boolean {
  return specifier.startsWith('.') || specifier.startsWith('/')
}

/**
 * Joins the imports that share a specifier and whether it's installed into one, in the order each first appears, and
 * leaves out those no file imports.
 */
function joinedImportsOf(imports: readonly UnfollowedImport[]): UnfollowedImport[] {
  const joined = new Map<string, UnfollowedImport>()

  for (const { specifier, paths: importing, installed } of imports) {
    const key = `${installed === true}:${specifier}`
    const known = joined.get(key) ?? { specifier, paths: [], ...(installed === true && { installed }) }

    joined.set(key, { ...known, paths: [...known.paths, ...importing.filter((path) => !known.paths.includes(path))] })
  }

  return [...joined.values()].filter(({ paths }) => paths.length > 0)
}

/**
 * Reads the imports the graph can't follow from the document `fallow dead-code --format json` prints: its unresolved
 * imports that aren't paths, marked installed when the package they name is installed, then its unlisted dependencies
 * that aren't installed where they're imported. Fallow counts
 * a package against the importing package's own `package.json`, so a package the workspace root lists and hoists, or a
 * workspace package linked into `node_modules`, counts as unlisted although the graph follows it.
 *
 * @throws {Error} When the document has no `unresolved_imports` or `unlisted_dependencies` array, or an entry is
 * malformed.
 */
export function unfollowedImportsOf(document: unknown, isInstalled: IsInstalled): UnfollowedImport[] {
  if (
    !isJsonObject(document) ||
    !Array.isArray(document.unresolved_imports) ||
    !Array.isArray(document.unlisted_dependencies)
  ) {
    throw new Error("Fallow's output has no unresolved_imports or unlisted_dependencies list.")
  }

  const unresolved = document.unresolved_imports
    .map((entry) => unresolvedImportOf(entry, isInstalled))
    .filter(({ specifier }) => !isPathSpecifier(specifier))
  const unlisted = document.unlisted_dependencies.map((entry) => unlistedDependencyOf(entry, isInstalled))

  return joinedImportsOf([...unresolved, ...unlisted])
}

/**
 * Tells whether the package `name` is installed for the file at `path`, relative to `root`: whether `node_modules`
 * holds it in the file's folder or a folder above it, up to `root`. That's where Node looks, so it covers packages the
 * workspace root hoists and workspace packages linked into `node_modules`. Under Yarn Plug'n'Play there's no
 * `node_modules`, so it finds none.
 */
export function isInstalledIn(root: string): IsInstalled {
  const top = resolve(root)

  return (name, path) => {
    let folder = dirname(resolve(top, path))

    while (!existsSync(join(folder, 'node_modules', name))) {
      if (folder === top || dirname(folder) === folder) {
        return false
      }

      folder = dirname(folder)
    }

    return true
  }
}

/**
 * What `execFile` rejects with when the process exits with a code, is killed or can't start.
 */
interface ExecFailure {
  /**
   * What the process wrote to stdout.
   */
  stdout?: string
  /**
   * What the process wrote to stderr.
   */
  stderr?: string
  /**
   * The exit code, or a code such as `ENOENT` when the process didn't start.
   */
  code?: number | string
  /**
   * Whether the timeout killed the process.
   */
  killed?: boolean
  /**
   * The failure's message.
   */
  message?: string
}

/**
 * What a run of Fallow gave.
 */
interface FallowRun {
  /**
   * What Fallow wrote to stdout.
   */
  stdout: string
  /**
   * Why the run failed, as one line, or `undefined` when it exited 0.
   */
  failure: string | undefined
}

/**
 * Words why a failed run failed: the timeout, Fallow's first line of stderr, or its exit code.
 */
export function fallowFailureOf({ stderr = '', code, killed, message }: ExecFailure): string {
  if (killed === true) {
    return `Fallow didn't finish within ${timeoutMs / 1000} s.`
  }

  const firstLine = stderr.split('\n').find((line) => line.trim() !== '')

  return firstLine?.trim() ?? (typeof code === 'number' ? `exit code ${code}` : (message ?? 'it failed'))
}

/**
 * Runs Fallow's dead code check for unresolved imports and unlisted dependencies. Fallow exits 1 when it finds anything, so a failing exit
 * still gives its output.
 */
async function runFallow(root: string): Promise<FallowRun> {
  const bin = createRequire(import.meta.url).resolve('fallow/bin/fallow')
  const args = [
    bin,
    'dead-code',
    '--unresolved-imports',
    '--unlisted-deps',
    '--format',
    'json',
    '--no-cache',
    '--root',
    root,
  ]

  try {
    const { stdout } = await execFileAsync(process.execPath, args, {
      cwd: root,
      maxBuffer: maxOutputBytes,
      timeout: timeoutMs,
      windowsHide: true,
    })

    return { stdout, failure: undefined }
  } catch (error) {
    const failure = error as ExecFailure

    return { stdout: failure.stdout ?? '', failure: fallowFailureOf(failure) }
  }
}

/**
 * Parses what Fallow wrote to stdout.
 *
 * @throws {Error} With `failure` when the text isn't JSON, or with a generic message when Fallow gave no failure.
 */
function documentOf(stdout: string, failure: string | undefined): unknown {
  try {
    return JSON.parse(stdout)
  } catch {
    throw new Error(failure ?? "Fallow's output isn't JSON.")
  }
}

/**
 * Asks Fallow for the imports in the project's code that the affected-stories graph can't follow. It runs with
 * `--no-cache`, so Fallow writes no `.fallow/` folder into the project.
 *
 * @throws {Error} With Fallow's own error message when it prints one as JSON, else with its first line of stderr, its
 * exit code or the timeout when its output isn't JSON.
 *
 * @public
 */
export const findUnfollowedImports: FindUnfollowedImports = async (root) => {
  const { stdout, failure } = await runFallow(root)
  const document = documentOf(stdout, failure)

  if (isJsonObject(document) && document.error === true && typeof document.message === 'string') {
    throw new Error(document.message)
  }

  return unfollowedImportsOf(document, isInstalledIn(root))
}

/**
 * How many imports the warning names before it counts the rest.
 */
const namedImportCount = 3

/**
 * Names the imports for the warning, each with the first file that imports it: up to three in full, `a in x.js and b
 * in y.js`, and past three the first three and how many more, `a in x.js, b in y.js, c in z.js and 2 more`.
 */
function importNamesOf(imports: readonly UnfollowedImport[]): string {
  const names = imports.map(({ specifier, paths }) => `${specifier} in ${paths[0]}`)

  if (names.length <= namedImportCount) {
    return listOf(names)
  }

  return `${names.slice(0, namedImportCount).join(', ')} and ${names.length - namedImportCount} more`
}

/**
 * Keeps, of each import, the files in `files`, and drops the imports left with none, in order.
 */
export function importsInFiles(imports: readonly UnfollowedImport[], files: ReadonlySet<string>): UnfollowedImport[] {
  return imports
    .map((found) => ({ ...found, paths: found.paths.filter((path) => files.has(path)) }))
    .filter(({ paths }) => paths.length > 0)
}

/**
 * Words the warning for imports that are aliases or packages that aren't installed. It names at most three imports,
 * and counts the rest.
 */
function missingImportsWarningOf(imports: readonly UnfollowedImport[]): string {
  const names = importNamesOf(imports)

  if (imports.length === 1) {
    return (
      `Warning: visual-check can't follow the import ${names}, so it can't tell which stories a change behind it ` +
      "affects. If it's an alias, declare it in paths in tsconfig.json. If it's a package, install it."
    )
  }

  return (
    `Warning: visual-check can't follow the imports ${names}, so it can't tell which stories a change behind them ` +
    "affects. If they're aliases, declare them in paths in tsconfig.json. If they're packages, install them."
  )
}

/**
 * Words the warning for imports of installed packages the graph still can't enter. Installing changes nothing, so it
 * points to `affected.selectAll` for an entry a build generates. It names at most three imports, and counts the rest.
 */
function installedImportsWarningOf(imports: readonly UnfollowedImport[]): string {
  const names = importNamesOf(imports)

  if (imports.length === 1) {
    return (
      `Warning: visual-check can't follow the import ${names}, so it can't tell which stories a change behind it ` +
      'affects. The package is installed, so the file it points to may be one a build generates. If so, add the ' +
      'files the build makes it from to affected.selectAll.'
    )
  }

  return (
    `Warning: visual-check can't follow the imports ${names}, so it can't tell which stories a change behind them ` +
    'affects. The packages are installed, so the files they point to may be ones a build generates. If so, add the ' +
    'files the build makes them from to affected.selectAll.'
  )
}

/**
 * Words the warnings for imports the graph can't follow: one for aliases and packages that aren't installed, then one
 * for installed packages it can't enter, each only when it has imports. It gives none when there are none.
 */
export function unfollowedImportsWarningsOf(imports: readonly UnfollowedImport[]): string[] {
  const installed = imports.filter((found) => found.installed === true)
  const missing = imports.filter((found) => found.installed !== true)

  return [
    ...(missing.length > 0 ? [missingImportsWarningOf(missing)] : []),
    ...(installed.length > 0 ? [installedImportsWarningOf(installed)] : []),
  ]
}

/**
 * Words the warning for a Fallow that couldn't run.
 */
export function fallowFailureWarningOf(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)

  return `Warning: Fallow couldn't check the imports: ${message}`
}
