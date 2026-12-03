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
 * Finds every occurrence of the docs host outside `docs-url.ts`, where `docsUrlOf` builds every link. Returns one
 * `<path>:<line>: …` problem per occurrence.
 *
 * @public
 */
export function findStrayDocsLinks(files: CliSideFile[]): string[] {
  const problems: string[] = []

  for (const { path, content } of files) {
    if (path === docsUrlFile) {
      continue
    }

    content.split('\n').forEach((line, index) => {
      if (line.includes(docsHost)) {
        problems.push(`${path}:${index + 1}: docs link written out; build it with \`docsUrlOf\` from ${docsUrlFile}`)
      }
    })
  }

  return problems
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
 * Says whether the docs app has a page at `/docs/<page>`: an MDX file anywhere under its content folder whose slug is
 * `page`, such as `<page>.mdx`, `<page>/index.mdx` or either inside a `(group)` folder.
 *
 * @public
 */
export function docsPageExists(root: URL, page: string): boolean {
  const folderPath = fileURLToPath(new URL(`${docsPagesFolder}/`, root))

  return readdirSync(folderPath, { recursive: true, encoding: 'utf8' })
    .map((path) => path.split(sep).join('/'))
    .some((path) => path.endsWith('.mdx') && docsPageSlug(path) === page)
}

/**
 * Finds every `docsUrlOf` call outside `docs-url.ts` that links a page the docs app doesn't have, or whose argument
 * isn't a string literal. Returns one problem per finding.
 *
 * @public
 */
export function findMissingDocsPages(files: CliSideFile[], pageExists: (page: string) => boolean): string[] {
  const problems: string[] = []

  for (const { path, content } of files) {
    if (path === docsUrlFile) {
      continue
    }

    content.split('\n').forEach((line, index) => {
      for (const call of line.matchAll(/docsUrlOf\((?:\s*(['"])([^'"]*)\1\s*\))?/g)) {
        const page = call[2]

        if (page === undefined) {
          problems.push(
            `${path}:${index + 1}: docsUrlOf's argument isn't a string literal, and this check can only read literal page names`,
          )
        } else if (!pageExists(page)) {
          problems.push(
            `${path}:${index + 1}: docsUrlOf('${page}') links /docs/${page}, which has no page in ${docsPagesFolder}`,
          )
        }
      }
    })
  }

  return problems
}
