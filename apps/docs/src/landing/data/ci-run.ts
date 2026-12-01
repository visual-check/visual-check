// The CI run the features' "same snapshots on every computer" figure cites; the hero cites a run of our own
// Storybooks (own-ci-run.ts). Run 45688077793 of visual-check/test-apps' CI workflow, on main, 2026-11-25 (head
// dfd979a). Its jobs ran visual-check from packages packed from visual-check's main, which print version 0.0.0. It is
// the last run that checked the same Storybook, sb11, on Linux and on the Windows host: later runs check Windows only
// inside WSL. The same run checked dnd-kit's five Storybooks (React, plain HTML, Vue, Solid and Svelte) on Linux, in the
// job https://github.com/visual-check/test-apps/actions/runs/45688077793/job/139468594043. sb11's 108 baselines were
// written on Linux amd64 by the update-baselines run 44950586000 and committed as test-apps 16e4a02. GitHub keeps a
// run's logs for 90 days, so these links stop showing the output around 2027-02-23: pick a newer green run of `main`
// then and change this file only.

/**
 * One job of the run: where it checked sb11, and the result line visual-check printed.
 */
interface CiJob {
  /**
   * The job's name in the run.
   */
  name: string
  /**
   * The job's page, with its log.
   */
  url: string
  /**
   * What the job ran on.
   */
  machine: string
  /**
   * The stories that passed, from the line visual-check printed at the end of `test`, such as `108 passed · 13.0s`.
   */
  passed: number
  /**
   * The seconds `test` took, from the same line.
   */
  seconds: number
}

/**
 * The run the features take their CI numbers from: sb11's `stories`, each with the baseline Linux CI wrote, checked
 * with 4 workers on Linux and on Windows, and the 110 stories of dnd-kit's five Storybooks in one job. The features
 * link the run's page, which shows every job passing to a visitor who isn't signed in to GitHub; a job's page shows its
 * log only after signing in.
 * @public
 */
export const ciRun = {
  url: 'https://github.com/visual-check/test-apps/actions/runs/45688077793',
  date: '2026-11-25',
  stories: 108,
  workers: 4,
  linux: {
    name: 'sb11 (ubuntu-24.04)',
    url: 'https://github.com/visual-check/test-apps/actions/runs/45688077793/job/139468594011',
    machine: 'A GitHub-hosted ubuntu-24.04 runner',
    passed: 108,
    seconds: 13.0,
  },
  windows: {
    name: 'sb11 (windows-2025)',
    url: 'https://github.com/visual-check/test-apps/actions/runs/45688077793/job/139468593988',
    machine: 'A GitHub-hosted Windows Server 2025 runner, with Docker Desktop',
    passed: 108,
    seconds: 15.6,
  },
  dndKit: {
    passed: 110,
    seconds: 15.5,
  },
} as const satisfies {
  url: string
  date: string
  stories: number
  workers: number
  linux: CiJob
  windows: CiJob
  dndKit: Pick<CiJob, 'passed' | 'seconds'>
}
