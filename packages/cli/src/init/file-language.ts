import { extname, join } from 'node:path'
import { isFile } from '../config/find-config.js'
import { mainFileIn } from './find-storybooks.js'

/**
 * The extensions of a Storybook main file that make it JavaScript.
 */
const javaScriptExtensions = new Set(['.js', '.mjs', '.cjs'])

/**
 * The names a modes file already in a config folder may have, in the order `init` looks for them. `init` keeps the
 * first it finds and writes none beside it.
 */
const modesFileNames = ['visual-check.ts', 'visual-check.mts', 'visual-check.js', 'visual-check.mjs']

/**
 * Whether a Storybook is JavaScript: its main file is `.js`, `.mjs` or `.cjs`, and no `tsconfig.json` sits in its
 * config folder, its package folder or the workspace root. A Storybook with no main file isn't.
 */
export function isJavaScriptOf({
  mainFile,
  hasTsconfig,
}: {
  /**
   * The path of the Storybook's main file, or `undefined` when it has none.
   */
  mainFile: string | undefined
  /**
   * Whether its config folder, its package folder or the workspace root holds a `tsconfig.json`.
   */
  hasTsconfig: boolean
}): boolean {
  return mainFile !== undefined && javaScriptExtensions.has(extname(mainFile)) && !hasTsconfig
}

/**
 * Returns the name of a config folder's modes file: the one already there, the first in `modesFileNames` that
 * `isPresent` finds, else `visual-check.js` for a JavaScript Storybook and `visual-check.ts` for any other.
 */
export function modesFileNameOf(javaScript: boolean, isPresent: (name: string) => boolean): string {
  return modesFileNames.find(isPresent) ?? (javaScript ? 'visual-check.js' : 'visual-check.ts')
}

/**
 * Returns the name of the config `init` writes: `visual-check.config.js` when the root has no `tsconfig.json` and
 * every Storybook it sets up is JavaScript, else `visual-check.config.ts`. With no Storybook to tell, it's
 * `visual-check.config.ts`.
 */
export function configFileNameOf({
  rootHasTsconfig,
  storybooksJavaScript,
}: {
  /**
   * Whether the workspace root holds a `tsconfig.json`.
   */
  rootHasTsconfig: boolean
  /**
   * Whether each Storybook `init` sets up is JavaScript.
   */
  storybooksJavaScript: readonly boolean[]
}): string {
  const javaScript = !rootHasTsconfig && storybooksJavaScript.length > 0 && storybooksJavaScript.every(Boolean)

  return javaScript ? 'visual-check.config.js' : 'visual-check.config.ts'
}

/**
 * Whether a folder holds a `tsconfig.json` on disk.
 */
export function holdsTsconfig(folder: string): boolean {
  return isFile(join(folder, 'tsconfig.json'))
}

/**
 * Whether a Storybook is JavaScript, as `isJavaScriptOf` tells, from its main file and the `tsconfig.json` files on
 * disk. Each folder is absolute.
 */
export function isJavaScriptStorybook({
  root,
  packageDir,
  configDir,
}: {
  /**
   * The workspace root.
   */
  root: string
  /**
   * The folder of the Storybook's package.
   */
  packageDir: string
  /**
   * Storybook's config folder.
   */
  configDir: string
}): boolean {
  return isJavaScriptOf({
    mainFile: mainFileIn(configDir),
    hasTsconfig: [configDir, packageDir, root].some(holdsTsconfig),
  })
}

/**
 * Returns the absolute path of a Storybook's modes file: the one already in its config folder, else the one `init`
 * writes there, `visual-check.js` for a JavaScript Storybook and `visual-check.ts` for any other.
 */
export function modesFileIn(configDir: string, javaScript: boolean): string {
  return join(
    configDir,
    modesFileNameOf(javaScript, (name) => isFile(join(configDir, name))),
  )
}
