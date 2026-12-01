import type { FirstRun } from '@/landing/pictures/first-run-terminal'
import { firstRunStories } from '@/landing/scenes/first-run-stories'
import { siteUrl } from '@/site-metadata/site'
import { browserVersion, cliVersion } from './cli-version'
import { exampleRun } from './example-run'

/**
 * The session the "How it works" terminal shows, from the CLI this site documents: init sets visual-check up in the
 * example run's repo, which has one Storybook at its root, so init names it after the repo's folder and calls it web.
 * Then the update script writes the first baselines, one per story of the sb11 test app (`firstRunStories`), and the
 * check script takes the example run's snapshots with its workers, which all pass.
 * @public
 */
export function firstRun(): FirstRun {
  const version = cliVersion()
  const run = exampleRun()

  return {
    version,
    browserVersion: browserVersion(),
    folder: run.folder,
    storybook: { folder: run.folder.split('/').at(-1) ?? run.folder, name: 'web', url: 'http://127.0.0.1:6006' },
    snapshots: run.snapshots,
    workers: run.workers,
    seconds: run.seconds,
    headers: {
      update: `visual-check ${version} · update · ${run.snapshots} snapshots · ${run.workers} workers`,
      check: run.header,
    },
    baselines: firstRunStories,
    report: run.report,
    ciDocs: `${siteUrl}/docs/ci`,
  }
}
