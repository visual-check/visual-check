import { docsUrlOf } from '../docs-site/docs-url.js'
import type { Message } from './segment.js'

/**
 * Asks the npm registry for the CLI's latest release. Gives `undefined` when it can't tell. Never throws.
 *
 * @public
 */
export type FindLatestRelease = () => Promise<string | undefined>

/**
 * The npm registry `findLatestRelease` asks by default.
 */
const npmRegistry = 'https://registry.npmjs.org'

/**
 * How long `findLatestRelease` waits for the registry by default, in ms. `init` asks while it probes Docker, so a
 * registry it can't reach costs at most this.
 */
const defaultTimeoutMs = 3000

/**
 * Asks `registry` for the CLI package's dist-tags and gives its `latest` tag. Gives `undefined` when the registry can't
 * be reached, doesn't answer within `timeoutMs`, answers with an error, or answers with no `latest` string.
 *
 * @public
 */
export async function findLatestRelease(
  registry: string = npmRegistry,
  timeoutMs: number = defaultTimeoutMs,
): Promise<string | undefined> {
  try {
    const response = await fetch(`${registry}/-/package/@visual-check/cli/dist-tags`, {
      signal: AbortSignal.timeout(timeoutMs),
    })

    if (!response.ok) {
      return undefined
    }

    const tags = (await response.json()) as { latest?: unknown } | null

    return typeof tags?.latest === 'string' ? tags.latest : undefined
  } catch {
    return undefined
  }
}

/**
 * Gives the parts of a plain version, such as `1.2.3`, else `undefined`: for a prerelease or anything else.
 */
function versionPartsOf(version: string): [number, number, number] | undefined {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)

  return match === null ? undefined : [Number(match[1]), Number(match[2]), Number(match[3])]
}

/**
 * Whether plain version `version` comes before plain version `other`.
 */
function isBefore(version: readonly number[], other: readonly number[]): boolean {
  const index = version.findIndex((part, partIndex) => part !== other[partIndex])

  return index !== -1 && (version[index] ?? 0) < (other[index] ?? 0)
}

/**
 * The docs page section on release-age settings.
 */
const releaseAgeUrl = docsUrlOf('getting-started#release-age-settings')

/**
 * Warns when the CLI that runs `init` is older than the latest release, as when a release-age setting held the newer
 * one back, and points to the docs section that says how to get past it. Says nothing when there's no latest release
 * to compare with, or either version isn't a plain one, such as a prerelease.
 */
export function olderReleaseWarningOf(cliVersion: string, latest: string | undefined): Message | undefined {
  const cliParts = versionPartsOf(cliVersion)
  const latestParts = latest === undefined ? undefined : versionPartsOf(latest)

  if (cliParts === undefined || latestParts === undefined || !isBefore(cliParts, latestParts)) {
    return undefined
  }

  return [
    `Warning: this is visual-check ${cliVersion}, and the latest release is ${latest}. A release-age setting, such as `,
    { code: 'min-release-age' },
    " in npm's config, can make ",
    { code: 'npx' },
    ' run an older release. To set up the latest, see ',
    { code: releaseAgeUrl },
    '.',
  ]
}
