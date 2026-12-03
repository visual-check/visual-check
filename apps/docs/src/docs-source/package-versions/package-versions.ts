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
   * The CLI's range for the browser package, as in `^157.0.0` or `^157.0.0 || ^158.0.0`.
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
   * The Storybook versions `@visual-check/storybook` supports, as in `9.1, 10 or 11`.
   */
  storybookVersions: string
  /**
   * The Storybook versions `@visual-check/storybook-addon` supports, as in `10`.
   */
  addonStorybookVersions: string
  /**
   * The React versions `@visual-check/storybook` supports, as in `18 and 19`.
   */
  reactVersions: string
  /**
   * The Vue versions `@visual-check/storybook` supports, as in `3`.
   */
  vueVersions: string
  /**
   * The Angular versions `@visual-check/storybook` supports, as in `18 and later`.
   */
  angularVersions: string
  /**
   * The Ubuntu release the browser image is built on, as in `24.04`.
   */
  ubuntuVersion: string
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
 * The versions a package's peer range for `name` allows: `9.1, 10 or 11` for `^9.1.0 || ^10.0.0 || ^11.0.0-0`,
 * `18 and 19` with `and` for `^18.0.0 || ^19.0.0`, and `18 and later` for `>=18.0.0`. An unreadable range throws,
 * naming the package.
 * @public
 */
export function formatPeerVersions(
  packageName: string,
  name: string,
  range: string,
  conjunction: 'or' | 'and' = 'or',
): string {
  const trim = (version: string) => version.replace(/(\.0)+$/, '')
  const oldest = /^>=(\d+\.\d+\.\d+)$/.exec(range)?.[1]

  if (oldest !== undefined) {
    return `${trim(oldest)} and later`
  }

  const versions = range.split(' || ').map((part) => {
    const version = /^\^(\d+\.\d+\.\d+)(-.+)?$/.exec(part)?.[1]

    if (version === undefined) {
      throw new Error(`${packageName}'s ${name} range, "${range}", isn't ^X.Y.Z joined by || or >=X.Y.Z.`)
    }

    return trim(version)
  })
  const last = versions.pop()

  return versions.length === 0 ? `${last}` : `${versions.join(', ')} ${conjunction} ${last}`
}

/**
 * The Ubuntu release in the browser image's `ARG UBUNTU=ubuntu:X.Y@sha256:…` line, as in `24.04`.
 * @public
 */
export function formatUbuntuVersion(dockerfile: string): string {
  const version = /^ARG UBUNTU=ubuntu:(\d+\.\d+)@sha256:/m.exec(dockerfile)?.[1]

  if (version === undefined) {
    throw new Error("The browser image's Dockerfile has no ARG UBUNTU=ubuntu:X.Y@sha256:… line.")
  }

  return version
}

/**
 * The first browser package version past the CLI's range, as in `159.0.0` for `^157.0.0 || ^158.0.0`. The range is one
 * or more `^N.0.0` joined by ` || `, as the CLI's `parseMajors` reads it and the browser bump writes it.
 * @public
 */
export function formatNextBrowserMajor(range: string): string {
  const majors = Array.from(range.matchAll(/\^(\d+)\.0\.0/g), ([, major]) => Number(major))

  if (majors.length === 0 || majors.map((major) => `^${major}.0.0`).join(' || ') !== range) {
    throw new Error(
      `The CLI's range for @visual-check/chromium, "${range}", isn't one or more ^<major>.0.0 joined by ||.`,
    )
  }

  return `${Math.max(...majors) + 1}.0.0`
}

// A placeholder's name starts lowercase, so a Windows variable such as `%LOCALAPPDATA%` stays as it is.
const placeholder = /%([a-z][A-Za-z]*)%/g

/**
 * Reads the versions from the repo's packages when the docs are built: `next build` runs in `apps/docs`.
 * @public
 */
export function readPackageVersions(root = join(process.cwd(), '../..')): PackageVersions {
  const readText = (path: string) => readFileSync(join(root, 'packages', path), 'utf8')
  const read = (path: string) => JSON.parse(readText(path))
  const browserPackage: { version: string } = read('chromium/package.json')
  const build: { chromium: string; image: { tag: string; digest: string } } = read('chromium/chromium.json')
  const cli: { engines: { node: string }; peerDependencies: Record<string, string> } = read('cli/package.json')
  const storybookPackage: { peerDependencies: Record<'storybook' | 'react' | 'vue' | '@angular/core', string> } =
    read('storybook/package.json')
  const addonPackage: { peerDependencies: Record<'storybook', string> } = read('storybook-addon/package.json')
  const peers = storybookPackage.peerDependencies
  const storybookName = '@visual-check/storybook'
  const addonName = '@visual-check/storybook-addon'
  const cliBrowserRange = cli.peerDependencies['@visual-check/chromium'] ?? ''

  return {
    browserVersion: browserPackage.version,
    chromiumVersion: build.chromium,
    browserImage: build.image.tag,
    browserImageDigest: build.image.digest,
    cliBrowserRange,
    nextBrowserMajor: formatNextBrowserMajor(cliBrowserRange),
    nodeVersion: formatNodeVersion(cli.engines.node),
    storybookVersions: formatPeerVersions(storybookName, 'Storybook', peers.storybook),
    addonStorybookVersions: formatPeerVersions(addonName, 'Storybook', addonPackage.peerDependencies.storybook),
    reactVersions: formatPeerVersions(storybookName, 'React', peers.react, 'and'),
    vueVersions: formatPeerVersions(storybookName, 'Vue', peers.vue, 'and'),
    angularVersions: formatPeerVersions(storybookName, 'Angular', peers['@angular/core'], 'and'),
    ubuntuVersion: formatUbuntuVersion(readText('chromium/image/Dockerfile')),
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
