// Vercel's Ignored Build Step for the docs site (vercel.json › ignoreCommand). It prints what it decided and exits 1 to
// build or 0 to skip. A preview always builds; production builds only for release-please's release commit, so the live
// site never describes unreleased behaviour.
//
// It runs before the install, so it must stay plain JavaScript that imports only Node's built-in modules.

import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/**
 * The subject release-please's release commit starts with (release-please-config.json › group-pull-request-title-pattern).
 *
 * @public
 */
export const releaseSubject = 'chore(main): release visual-check libraries'

/**
 * Decides whether Vercel builds this deployment. A preview, any other environment and a missing one always build;
 * production builds only when the commit message's first line starts with the release subject.
 *
 * @public
 * @param {{ vercelEnv: string | undefined, commitMessage: string | undefined }} input `VERCEL_ENV` and `VERCEL_GIT_COMMIT_MESSAGE`.
 * @returns {{ build: boolean, reason: string }} The decision and the reason for it.
 */
export function shouldBuild({ vercelEnv, commitMessage }) {
  if (vercelEnv !== 'production') {
    return { build: true, reason: `not a production build (VERCEL_ENV is ${vercelEnv ?? 'unset'})` }
  }

  const subject = (commitMessage ?? '').split('\n')[0] ?? ''

  return subject.startsWith(releaseSubject)
    ? { build: true, reason: 'production, and the commit is a release' }
    : { build: false, reason: 'production, and the commit is not a release' }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { build, reason } = shouldBuild({
    vercelEnv: process.env.VERCEL_ENV,
    commitMessage: process.env.VERCEL_GIT_COMMIT_MESSAGE,
  })

  console.log(`${build ? 'Building' : 'Skipping'}: ${reason}.`)
  process.exitCode = build ? 1 : 0
}
