import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { defaultBaselinesIn } from '../config/resolve-config.js'
import { relativePathOf } from './find-storybooks.js'
import { dependencyFields, isJsonObject } from './package-manager.js'

/**
 * The content of each `.visual-check/.gitignore`: ignore everything except the baselines and this file.
 */
export const visualCheckGitignore = '/*\n!/baselines/\n!/.gitignore\n'

/**
 * The content of `<configDir>/visual-check.ts`: no modes, a commented example of one, and a comment that shows how to
 * spread `visualCheck` into the parameters in the preview file, which sets options for every story.
 */
export const modesFileSource = `import { defineVisualCheck } from '@visual-check/storybook'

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
 * A Storybook to put in the config.
 */
export interface ConfigStorybook {
  /**
   * The Storybook's name, which is its key in `storybooks`.
   */
  name: string
  /**
   * The URL the Storybook is served at.
   */
  url: string
  /**
   * The folder Storybook runs in, relative to the config's folder. Left out when it is `'.'`.
   */
  dir?: string
  /**
   * Storybook's config folder, relative to `dir`. Left out when it is `'.storybook'`.
   */
  configDir?: string
  /**
   * The baselines folder, relative to `dir`. Left out when it is `'.visual-check/baselines'`.
   */
  baselines?: string
}

/**
 * The baselines folder the config uses when it sets none, relative to `dir`.
 */
const defaultBaselines = '.visual-check/baselines'

/**
 * Builds the config entry of a Storybook from where it is: the folder it runs in becomes `dir`, relative to the
 * config's folder, and its config folder becomes `configDir`, relative to `dir`. Its baselines stay in its package
 * folder: when that isn't `dir`, as for an Nx executor that runs Storybook in the workspace root, `baselines` points
 * there, relative to `dir`.
 */
export function configStorybookOf(place: {
  /**
   * The Storybook's name.
   */
  name: string
  /**
   * The URL the Storybook is served at.
   */
  url: string
  /**
   * The absolute folder that holds the config.
   */
  configFolder: string
  /**
   * The absolute folder of the Storybook's package.
   */
  packageDir: string
  /**
   * The absolute folder Storybook runs in.
   */
  runDir: string
  /**
   * The absolute path of Storybook's config folder.
   */
  configDir: string
}): ConfigStorybook {
  const { name, url, configFolder, packageDir, runDir, configDir } = place

  return {
    name,
    url,
    dir: relativePathOf(configFolder, runDir),
    configDir: relativePathOf(runDir, configDir),
    baselines: relativePathOf(runDir, defaultBaselinesIn(packageDir)),
  }
}

/**
 * The matcher for a property name that needs no quotes in an object literal.
 */
const identifierPattern = /^[A-Za-z_$][A-Za-z0-9_$]*$/

/**
 * Returns `value` as a single-quoted string literal, escaping `\`, `'` and the line breaks.
 */
function quoted(value: string): string {
  const escaped = value
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\n', '\\n')
    .replaceAll('\r', '\\r')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029')

  return `'${escaped}'`
}

/**
 * Returns `name` as an object key: bare when it is a valid identifier, single-quoted otherwise.
 */
function keyOf(name: string): string {
  return identifierPattern.test(name) ? name : quoted(name)
}

/**
 * Returns the one-line object literal of a Storybook. The properties come in a fixed order: `dir`, `configDir`,
 * `baselines`, `url`. Each is left out when it is the default: `dir` when it is `'.'`, `configDir` when it is
 * `'.storybook'` and `baselines` when it is `'.visual-check/baselines'`.
 */
function storybookLiteralOf(storybook: ConfigStorybook): string {
  const properties: string[] = []

  if (storybook.dir !== undefined && storybook.dir !== '.') {
    properties.push(`dir: ${quoted(storybook.dir)}`)
  }

  if (storybook.configDir !== undefined && storybook.configDir !== '.storybook') {
    properties.push(`configDir: ${quoted(storybook.configDir)}`)
  }

  if (storybook.baselines !== undefined && storybook.baselines !== defaultBaselines) {
    properties.push(`baselines: ${quoted(storybook.baselines)}`)
  }

  properties.push(`url: ${quoted(storybook.url)}`)

  return `{ ${properties.join(', ')} }`
}

/**
 * Returns the entry of one Storybook under `storybooks`, as one line with no indentation, such as
 * `'web-app': { url: 'http://127.0.0.1:6006' },`. The name is quoted when it isn't an identifier.
 */
export function configEntryOf(storybook: ConfigStorybook): string {
  return `${keyOf(storybook.name)}: ${storybookLiteralOf(storybook)},`
}

/**
 * Returns the source of `visual-check.config.ts`. It holds only what differs from the defaults: each Storybook's
 * `url`, plus its `dir`, `configDir` and `baselines` when they aren't the defaults. Never `platform`, `image` or any other key.
 */
export function configSourceOf(storybooks: readonly ConfigStorybook[]): string {
  const lines = storybooks.map((storybook) => `    ${configEntryOf(storybook)}`)

  return [
    "import { defineConfig } from '@visual-check/cli'",
    '',
    'export default defineConfig({',
    '  storybooks: {',
    ...lines,
    '  },',
    '})',
    '',
  ].join('\n')
}

/**
 * Writes `content` to `path`, creating the parent folders. Never overwrites: a file already there is left as it is.
 * Any other error is thrown.
 */
export function writeIfMissing(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true })

  try {
    writeFileSync(path, content, { flag: 'wx' })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
      throw error
    }
  }
}

/**
 * Returns the indentation a JSON text uses: the leading whitespace of its first indented line, or two spaces when
 * no line is indented.
 */
function indentationOf(text: string): string {
  return /^[ \t]+(?=\S)/m.exec(text)?.[0] ?? '  '
}

/**
 * Returns the `scripts` of a manifest as a plain object, or `undefined` when it has none. Throws when `scripts` is
 * there but isn't an object.
 */
function ownScriptsOf(manifest: Record<string, unknown>, manifestPath: string): Record<string, unknown> | undefined {
  const { scripts } = manifest

  if (scripts === undefined) {
    return undefined
  }

  if (!isJsonObject(scripts)) {
    throw new Error(`The "scripts" field of ${manifestPath} is not an object, so init can't add scripts to it.`)
  }

  return scripts
}

/**
 * Reads a `package.json` as its text and its parsed object. Throws when it can't be read or isn't a JSON object, with
 * `use` saying what `init` meant to do, as in `can't ${use}`.
 */
function readManifestFile(manifestPath: string, use: string): { text: string; manifest: Record<string, unknown> } {
  const text = readFileSync(manifestPath, 'utf8')
  const manifest: unknown = JSON.parse(text)

  if (!isJsonObject(manifest)) {
    throw new Error(`${manifestPath} is not a JSON object, so init can't ${use}.`)
  }

  return { text, manifest }
}

/**
 * Writes a changed manifest back to the `package.json` `text` was read from, the way that text is written: its
 * indentation, its line endings (LF or CRLF) and its trailing newline (or lack of one). Key order stays as it is.
 */
function writeManifestFile(manifestPath: string, text: string, manifest: Record<string, unknown>): void {
  const json = JSON.stringify(manifest, null, indentationOf(text)) + (text.endsWith('\n') ? '\n' : '')

  writeFileSync(manifestPath, text.includes('\r\n') ? json.replaceAll('\n', '\r\n') : json)
}

/**
 * Sets a dependency a `package.json` lists to `version`, in the field that lists it, when it's at another spec, such as
 * `^1.2.3`. A dependency it doesn't list is left out, and an unchanged file isn't written. The file keeps its
 * indentation, line endings, key order and trailing newline. Throws when the file can't be read or isn't a JSON object.
 */
export function pinDependency(manifestPath: string, name: string, version: string): void {
  const { text, manifest } = readManifestFile(manifestPath, `pin ${name}`)

  for (const field of dependencyFields) {
    const listed = manifest[field]

    if (isJsonObject(listed) && Object.hasOwn(listed, name)) {
      if (listed[name] !== version) {
        listed[name] = version
        writeManifestFile(manifestPath, text, manifest)
      }

      return
    }
  }
}

/**
 * Sets the scripts of a `package.json`: adds the missing ones and replaces the ones that run something else. Gives the
 * names of the scripts it replaced, in the given order. The file keeps its indentation, its line endings (LF or CRLF),
 * its key order and its trailing newline (or lack of one). When nothing changes, the file isn't written. Throws when
 * the file isn't a JSON object or its `scripts` isn't one.
 */
export function setScripts(manifestPath: string, scripts: Record<string, string>): string[] {
  const { text, manifest } = readManifestFile(manifestPath, 'add scripts to it')
  const existing = ownScriptsOf(manifest, manifestPath) ?? {}
  const changed = Object.keys(scripts).filter(
    (name) => !Object.hasOwn(existing, name) || existing[name] !== scripts[name],
  )

  if (changed.length === 0) {
    return []
  }

  manifest.scripts = { ...existing, ...scripts }
  writeManifestFile(manifestPath, text, manifest)

  return changed.filter((name) => Object.hasOwn(existing, name))
}
