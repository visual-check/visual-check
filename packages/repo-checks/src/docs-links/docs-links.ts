import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * A file on the CLI's side of the docs link rule: its path from the repo root, with forward slashes, and its text.
 *
 * @public
 */
export interface CliSideFile {
  /**
   * The path from the repo root, with forward slashes.
   */
  path: string
  /**
   * The file's text.
   */
  content: string
}

const docsHost = 'visual-check.vercel.app'
// The one file that holds the docs address.
const docsUrlFile = 'packages/cli/src/docs-site/docs-url.ts'
const appSiteFile = 'apps/docs/src/site-metadata/site/site.ts'
const docsPagesFolder = 'apps/docs/content/docs'
// Where docs links could hide, and which files count there.
const sourceFolders = [
  { folder: 'packages/cli/src/', matches: (name: string) => /\.tsx?$/.test(name) },
  { folder: 'packages/cli/skill/', matches: () => true },
  { folder: 'packages/storybook/src/', matches: (name: string) => /\.tsx?$/.test(name) },
  { folder: 'packages/storybook-addon/src/', matches: (name: string) => /\.tsx?$/.test(name) },
]
// Tests legitimately assert full URLs.
const testOrFixture = /\.(?:test|fixture)\.tsx?$/

/**
 * Reads the files that must not hold the docs address: the CLI's sources and agent skill, and the Storybook packages'
 * sources, without tests and fixtures.
 *
 * @public
 */
export function readCliSideFiles(root: URL): CliSideFile[] {
  const files: CliSideFile[] = []

  for (const { folder, matches } of sourceFolders) {
    const folderPath = fileURLToPath(new URL(folder, root))

    for (const entry of readdirSync(folderPath, { recursive: true, withFileTypes: true })) {
      const fullPath = join(entry.parentPath, entry.name)
      const path = `${folder}${relative(folderPath, fullPath).split(sep).join('/')}`

      if (
        !entry.isFile() ||
        !matches(entry.name) ||
        testOrFixture.test(entry.name) ||
        path.split('/').includes('node_modules')
      ) {
        continue
      }

      files.push({ path, content: readFileSync(fullPath, 'utf8') })
    }
  }

  return files
}

/**
 * Gives each line of the files other than `docs-url.ts`, with where it is as `<path>:<line>`.
 */
function linesOutsideDocsUrl(files: CliSideFile[]): { at: string; line: string }[] {
  return files
    .filter(({ path }) => path !== docsUrlFile)
    .flatMap(({ path, content }) => content.split('\n').map((line, index) => ({ at: `${path}:${index + 1}`, line })))
}

/**
 * Finds every occurrence of the docs host outside `docs-url.ts`, where `docsUrlOf` builds every link. Returns one
 * `<path>:<line>: …` problem per occurrence.
 *
 * @public
 */
export function findStrayDocsLinks(files: CliSideFile[]): string[] {
  return linesOutsideDocsUrl(files)
    .filter(({ line }) => line.includes(docsHost))
    .map(({ at }) => `${at}: docs link written out; build it with \`docsUrlOf\` from ${docsUrlFile}`)
}

/**
 * Returns the address literal a source file holds: the string assigned to `siteUrl` or `docsSiteUrl`.
 */
function addressOf(source: string): string | undefined {
  return /\b(?:siteUrl|docsSiteUrl)\s*=\s*['"`](https:\/\/[^'"`\s]+)['"`]/.exec(source)?.[1]
}

/**
 * Finds a difference between the address the CLI builds docs links from and the one the docs app holds, or either
 * address missing.
 *
 * @public
 */
export function findAddressMismatch(cliDocsUrlSource: string, appSiteSource: string): string[] {
  const cliAddress = addressOf(cliDocsUrlSource)
  const appAddress = addressOf(appSiteSource)
  const problems: string[] = []

  if (cliAddress === undefined) {
    problems.push(`${docsUrlFile}: no address literal found`)
  }

  if (appAddress === undefined) {
    problems.push(`${appSiteFile}: no address literal found`)
  }

  if (cliAddress !== undefined && appAddress !== undefined && cliAddress !== appAddress) {
    problems.push(`${appSiteFile}: address ${appAddress} differs from ${cliAddress} in ${docsUrlFile}`)
  }

  return problems
}

/**
 * Turns a page's path under the docs content folder, with forward slashes, into its slug, the part after `/docs/`: drops
 * `.mdx`, every `(group)` folder, which Fumadocs keeps out of the address, and a final `index`. `(guides)/modes.mdx` is
 * `modes`, `(guides)/index.mdx` is `` (the docs index) and `b/index.mdx` is `b`.
 *
 * @public
 */
export function docsPageSlug(path: string): string {
  const segments = path
    .replace(/\.mdx$/, '')
    .split('/')
    .filter((segment) => !/^\(.*\)$/.test(segment))

  if (segments.at(-1) === 'index') {
    segments.pop()
  }

  return segments.join('/')
}

/**
 * Gives the anchor the docs site gives a heading: its text in lower case, without backticks and other punctuation,
 * with a `-` for each space.
 */
function headingAnchorOf(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/ /g, '-')
}

/**
 * Says whether the docs app has a page at `/docs/<page>`: an MDX file anywhere under its content folder whose slug is
 * `page`, such as `<page>.mdx`, `<page>/index.mdx` or either inside a `(group)` folder. A `page#anchor` also needs a
 * heading on that page whose anchor is `anchor`.
 *
 * @public
 */
export function docsPageExists(root: URL, page: string): boolean {
  const [slug, anchor] = page.split('#')
  const folderPath = fileURLToPath(new URL(`${docsPagesFolder}/`, root))
  const path = readdirSync(folderPath, { recursive: true, encoding: 'utf8' })
    .map((found) => found.split(sep).join('/'))
    .find((found) => found.endsWith('.mdx') && docsPageSlug(found) === slug)

  if (path === undefined || anchor === undefined) {
    return path !== undefined
  }

  return readFileSync(join(folderPath, path), 'utf8')
    .split('\n')
    .some((line) => {
      const heading = /^#{2,6} (.+)$/.exec(line)?.[1]

      return heading !== undefined && headingAnchorOf(heading) === anchor
    })
}

/**
 * Finds every `docsUrlOf` call outside `docs-url.ts` that links a page the docs app doesn't have, or whose argument
 * isn't a string literal. Returns one problem per finding.
 *
 * @public
 */
export function findMissingDocsPages(files: CliSideFile[], pageExists: (page: string) => boolean): string[] {
  const problems: string[] = []

  for (const { at, line } of linesOutsideDocsUrl(files)) {
    for (const call of line.matchAll(/docsUrlOf\((?:\s*(['"])([^'"]*)\1\s*\))?/g)) {
      const page = call[2]

      if (page === undefined) {
        problems.push(
          `${at}: docsUrlOf's argument isn't a string literal, and this check can only read literal page names`,
        )
      } else if (!pageExists(page)) {
        problems.push(`${at}: docsUrlOf('${page}') links /docs/${page}, which has no page in ${docsPagesFolder}`)
      }
    }
  }

  return problems
}
