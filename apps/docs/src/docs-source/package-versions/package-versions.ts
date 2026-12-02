import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The versions a docs page writes as placeholders, such as `%browserVersion%`, by placeholder name.
 * @public
 */
export interface PackageVersions {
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
  /**
   * The oldest Node.js the CLI runs on, as in `22.17`.
   */
  nodeVersion: string
  /**
   * The Storybook versions the addon supports, as in `9.1, 10 or 11`.
   */
  storybookVersions: string
}

/**
 * The oldest Node.js a `>=X.Y.Z` range allows, as in `22.17` for `>=22.17.0`.
 * @public
 */
export function formatNodeVersion(range: string): string {
  const version = /^>=(\d+\.\d+\.\d+)$/.exec(range)?.[1]

  if (version === undefined) {
    throw new Error(`The CLI's Node.js range, "${range}", isn't >=X.Y.Z.`)
  }

  return version.replace(/\.0$/, '')
}

/**
 * The versions a `^X.Y.Z || …` range allows, as in `9.1, 10 or 11` for `^9.1.0 || ^10.0.0 || ^11.0.0-0`.
 * @public
 */
export function formatStorybookVersions(range: string): string {
  const versions = range.split(' || ').map((part) => {
    const version = /^\^(\d+\.\d+\.\d+)(-.+)?$/.exec(part)?.[1]

    if (version === undefined) {
      throw new Error(`The addon's Storybook range, "${range}", isn't ^X.Y.Z joined by ||.`)
    }

    return version.replace(/(\.0)+$/, '')
  })
  const last = versions.pop()

  return versions.length === 0 ? `${last}` : `${versions.join(', ')} or ${last}`
}

// A placeholder's name starts lowercase, so a Windows variable such as `%LOCALAPPDATA%` stays as it is.
const placeholder = /%([a-z][A-Za-z]*)%/g

/**
 * Reads the versions from the repo's packages when the docs are built: `next build` runs in `apps/docs`.
 * @public
 */
export function readPackageVersions(root = join(process.cwd(), '../..')): PackageVersions {
  const read = (path: string) => JSON.parse(readFileSync(join(root, 'packages', path), 'utf8'))
  const browserPackage: { version: string } = read('chromium/package.json')
  const build: { chromium: string; image: { tag: string; digest: string } } = read('chromium/chromium.json')
  const cli: { engines: { node: string }; peerDependencies: Record<string, string> } = read('cli/package.json')
  const addon: { peerDependencies: { storybook: string } } = read('storybook/package.json')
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
    nodeVersion: formatNodeVersion(cli.engines.node),
    storybookVersions: formatStorybookVersions(addon.peerDependencies.storybook),
  }
}

/**
 * Replaces every placeholder in a text with its version. An unknown placeholder throws, so a typo fails the build.
 * @public
 */
export function fillPackageVersions(text: string, versions: PackageVersions): string {
  return text.replace(placeholder, (_, name: string) => {
    if (!Object.hasOwn(versions, name)) {
      throw new Error(`Unknown placeholder %${name}% in a docs page. Known: ${Object.keys(versions).join(', ')}.`)
    }

    return versions[name as keyof PackageVersions]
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
export function remarkPackageVersions(versions: PackageVersions = readPackageVersions()) {
  const fill = (node: MarkdownNode) => {
    if (filled.has(node.type) && node.value !== undefined) {
      node.value = fillPackageVersions(node.value, versions)
    }

    node.children?.forEach(fill)
  }

  return fill
}
