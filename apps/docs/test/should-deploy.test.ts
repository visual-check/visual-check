import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { releaseSubject as releasePrefix, shouldBuild } from '../scripts/should-deploy.mjs'

const releaseSubject = `${releasePrefix} (#123)`
const script = fileURLToPath(new URL('../scripts/should-deploy.mjs', import.meta.url))

/**
 * Runs the script as Vercel does and returns its exit code.
 */
const exitCodeOf = (env: Record<string, string>) => {
  // Next's types make NODE_ENV required on `NodeJS.ProcessEnv`; the script reads only the Vercel variables.
  const processEnv = { PATH: process.env.PATH ?? '', NODE_ENV: 'test' as const, ...env }

  return spawnSync(process.execPath, [script], { env: processEnv }).status
}

describe('shouldBuild', () => {
  it.each(['feat(docs): a page', releaseSubject, ''])('builds a preview for the message %j', (commitMessage) => {
    expect(shouldBuild({ vercelEnv: 'preview', commitMessage }).build).toBe(true)
  })

  it('builds any other environment', () => {
    expect(shouldBuild({ vercelEnv: 'development', commitMessage: 'feat(docs): a page' }).build).toBe(true)
  })

  it('builds production for a release commit', () => {
    expect(shouldBuild({ vercelEnv: 'production', commitMessage: releaseSubject }).build).toBe(true)
  })

  it('builds production for a release commit with a body', () => {
    expect(shouldBuild({ vercelEnv: 'production', commitMessage: `${releaseSubject}\n\nnotes` }).build).toBe(true)
  })

  it('skips production for any other commit', () => {
    expect(shouldBuild({ vercelEnv: 'production', commitMessage: 'feat(docs): a page' }).build).toBe(false)
  })

  it('skips production when only the second line names the release', () => {
    expect(shouldBuild({ vercelEnv: 'production', commitMessage: `feat(docs): a page\n${releaseSubject}` }).build).toBe(
      false,
    )
  })

  it('skips production with no commit message', () => {
    expect(shouldBuild({ vercelEnv: 'production', commitMessage: undefined }).build).toBe(false)
  })

  it('builds when the environment is missing, as locally and in CI', () => {
    expect(shouldBuild({ vercelEnv: undefined, commitMessage: undefined }).build).toBe(true)
  })

  it('says why', () => {
    expect(shouldBuild({ vercelEnv: 'production', commitMessage: 'feat: x' }).reason).toMatch(/not a release/)
    expect(shouldBuild({ vercelEnv: 'preview', commitMessage: 'feat: x' }).reason).toMatch(/not a production build/)
  })
})

describe('the script', () => {
  it('exits 1 to build a release on production', () => {
    expect(exitCodeOf({ VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_MESSAGE: releaseSubject })).toBe(1)
  })

  it('exits 0 to skip another commit on production', () => {
    expect(exitCodeOf({ VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_MESSAGE: 'feat: x' })).toBe(0)
  })

  it('exits 1 to build a preview', () => {
    expect(exitCodeOf({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_MESSAGE: 'feat: x' })).toBe(1)
  })
})

describe('the release subject', () => {
  it("is release-please's group pull request title for main", () => {
    const config = JSON.parse(readFileSync(new URL('../../../release-please-config.json', import.meta.url), 'utf8'))
    const pattern: string = config['group-pull-request-title-pattern']

    expect(releasePrefix).toBe(pattern.replace('$' + '{scope}', '(main)'))
  })
})
