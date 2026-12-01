import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The version of one of the repo's packages, from its `package.json`, read when the page is built: `next build` runs
 * in `apps/docs`.
 */
function packageVersion(folder: string): string {
  const packageJson = JSON.parse(
    readFileSync(join(process.cwd(), `../../packages/${folder}/package.json`), 'utf8'),
  ) as {
    version: string
  }

  return packageJson.version
}

/**
 * The CLI's version, from `packages/cli/package.json`. Only release-please's release commit changes it, so on the live
 * site it is the version on npm.
 */
export function cliVersion(): string {
  return packageVersion('cli')
}

/**
 * The browser package's version, from `packages/chromium/package.json`: the `@visual-check/chromium` that init
 * installs.
 */
export function browserVersion(): string {
  return packageVersion('chromium')
}
