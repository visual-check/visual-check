import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The CLI's version, from `packages/cli/package.json`, read when the page is built: `next build` runs in `apps/docs`.
 * Production deploys only from release commits, so on the live site it is the version on npm.
 */
export function cliVersion(): string {
  const packageJson = JSON.parse(readFileSync(join(process.cwd(), '../../packages/cli/package.json'), 'utf8')) as {
    version: string
  }

  return packageJson.version
}
