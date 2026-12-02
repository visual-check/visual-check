import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The browser versions a docs page writes as placeholders, such as `%browserVersion%`, by placeholder name.
 * @public
 */
export interface BrowserVersions {
  /**
   * The browser package's version, as in `157.0.0`.
   */
  browserVersion: string
  /**
   * The Chromium build the browser package holds, as in `157.0.8103.78`.
   */
  chromiumVersion: string
  /**
   * The image the browser package names, with its tag, as in `ghcr.io/visual-check/chromium:157.0.0`.
   */
  browserImage: string
  /**
   * That image's digest, as in `sha256:…`.
   */
  browserImageDigest: string
  /**
   * The CLI's range for the browser package, as in `^157.0.0`.
   */
  cliBrowserRange: string
  /**
   * The first browser package version past that range, as in `158.0.0`.
   */
  nextBrowserMajor: string
}

// A placeholder's name starts lowercase, so a Windows variable such as `%LOCALAPPDATA%` stays as it is.
const placeholder = /%([a-z][A-Za-z]*)%/g

/**
 * Reads the versions from the repo's packages when the docs are built: `next build` runs in `apps/docs`.
 * @public
 */
export function readBrowserVersions(root = join(process.cwd(), '../..')): BrowserVersions {
  const read = (path: string) => JSON.parse(readFileSync(join(root, 'packages', path), 'utf8'))
  const browserPackage: { version: string } = read('chromium/package.json')
  const build: { chromium: string; image: { tag: string; digest: string } } = read('chromium/chromium.json')
  const cli: { peerDependencies: Record<string, string> } = read('cli/package.json')
  const cliBrowserRange = cli.peerDependencies['@visual-check/chromium'] ?? ''
  const major = /^\^(\d+)\.0\.0$/.exec(cliBrowserRange)?.[1]

  if (major === undefined) {
    throw new Error(`The CLI's range for @visual-check/chromium, "${cliBrowserRange}", isn't ^<major>.0.0.`)
  }

  return {
    browserVersion: browserPackage.version,
    chromiumVersion: build.chromium,
    browserImage: build.image.tag,
    browserImageDigest: build.image.digest,
    cliBrowserRange,
    nextBrowserMajor: `${Number(major) + 1}.0.0`,
  }
}

/**
 * Replaces every placeholder in a text with its version. An unknown placeholder throws, so a typo fails the build.
 * @public
 */
export function fillBrowserVersions(text: string, versions: BrowserVersions): string {
  return text.replace(placeholder, (_, name: string) => {
    if (!Object.hasOwn(versions, name)) {
      throw new Error(`Unknown placeholder %${name}% in a docs page. Known: ${Object.keys(versions).join(', ')}.`)
    }

    return versions[name as keyof BrowserVersions]
  })
}

/**
 * A Markdown node, as far as this plugin reads it.
 */
interface MarkdownNode {
  /**
   * The node's kind, such as `text` or `code`.
   */
  type: string
  /**
   * A leaf node's text.
   */
  value?: string
  /**
   * A parent node's children.
   */
  children?: MarkdownNode[]
}

const filled = new Set(['text', 'inlineCode', 'code'])

/**
 * The remark plugin that fills the placeholders in a page's text, inline code and code blocks.
 * @public
 */
export function remarkBrowserVersions(versions: BrowserVersions = readBrowserVersions()) {
  const fill = (node: MarkdownNode) => {
    if (filled.has(node.type) && node.value !== undefined) {
      node.value = fillBrowserVersions(node.value, versions)
    }

    node.children?.forEach(fill)
  }

  return fill
}
