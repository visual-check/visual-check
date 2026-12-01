import { siteUrl } from '@/site-metadata/site/site'
import { browserVersion, cliVersion } from './cli-version'
import { exampleRun } from './example-run'
import { firstRunBaselines } from './first-run-baselines'

/**
 * The session the first-run terminal shows: visual-check set up at the root of a workspace with one Storybook in a
 * package, the first baselines written, then the first check.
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
   * The repo's folder, which the terminal's title names, such as `~/visual-check`.
   */
  folder: string
  /**
   * The Storybook in the workspace's package: the folder init names it by, which is the package's, and its name and
   * URL, the answers to init's first two questions, and the package's name.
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
   * The keys of the baselines the update script writes, in the order it prints them.
   */
  baselines: readonly string[]
  /**
   * The folder the update script writes the baselines to, relative to the repo's root.
   */
  baselinesDir: string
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
  /**
   * The name of the workspace package it is in, which the command that starts it filters by.
   */
  packageName: string
}

/**
 * The session the "How it works" terminal shows, as a real first run in this repo printed it on 2026-12-01
 * (how: the header of example-run.ts), with the CLI this site documents: init sets visual-check up at the
 * root of the example run's repo for the design system's Storybook, in `packages/design-system`, and takes the
 * default answers, which name it after its package. Then the update script writes the first baselines, one per story
 * and mode (`firstRunBaselines`), and the check script takes the same snapshots with the example run's workers, which
 * all pass in 7.5 seconds.
 * @public
 */
export function firstRun(): FirstRun {
  const version = cliVersion()
  const run = exampleRun()

  return {
    version,
    browserVersion: browserVersion(),
    folder: run.folder,
    storybook: {
      folder: 'packages/design-system',
      name: 'design-system',
      url: 'http://127.0.0.1:6007',
      packageName: '@visual-check/design-system',
    },
    snapshots: run.snapshots,
    workers: run.workers,
    seconds: 7.5,
    headers: {
      update: `visual-check ${version} · update · ${run.snapshots} snapshots · ${run.workers} workers`,
      check: run.header,
    },
    baselines: firstRunBaselines,
    baselinesDir: 'packages/design-system/.visual-check/baselines',
    report: run.report,
    ciDocs: `${siteUrl}/docs/ci`,
  }
}
