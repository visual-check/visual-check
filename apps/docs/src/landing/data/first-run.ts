import { siteUrl } from '@/site-metadata/site/site'
import { browserVersion, cliVersion } from './cli-version'
import { exampleRun } from './example-run'
import { firstRunStories } from './first-run-stories'

/**
 * The session the first-run terminal shows: visual-check set up in a repo with one Storybook at its root, the first
 * baselines written, then the first check.
 * @public
 */
export interface FirstRun {
  /**
   * The CLI's version, which init's first line names and its install commands add.
   */
  version: string
  /**
   * The version of the browser package init installs.
   */
  browserVersion: string
  /**
   * The repo's folder, which the terminal's title names, such as `~/acme`.
   */
  folder: string
  /**
   * The Storybook at the repo's root: the folder init names it by, which is the repo's, and its name and URL, the
   * answers to init's first two questions.
   */
  storybook: StorybookAnswers
  /**
   * The snapshots the update script and the check script take.
   */
  snapshots: number
  /**
   * The workers they take them with.
   */
  workers: number
  /**
   * How long the check takes, in seconds, which its counts line prints. The update's spinner counts at that pace too.
   */
  seconds: number
  /**
   * The first line each script prints: the CLI's version, the command, the snapshots and the workers.
   */
  headers: Record<'update' | 'check', string>
  /**
   * The IDs of the stories whose baselines the update script writes, in the order it prints them.
   */
  baselines: readonly string[]
  /**
   * The report's path, which both scripts print last.
   */
  report: string
  /**
   * The docs page about CI, which init points to last.
   */
  ciDocs: string
}

/**
 * The Storybook init sets up, as its questions name it.
 * @public
 */
export interface StorybookAnswers {
  /**
   * The folder init names it by.
   */
  folder: string
  /**
   * Its name in the config.
   */
  name: string
  /**
   * Its URL.
   */
  url: string
}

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
