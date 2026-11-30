// The CI run the landing page cites: run 45688077793 of visual-check/test-apps' CI workflow, on main, 2026-11-25 (head
// dfd979a). Its jobs ran visual-check from packages packed from visual-check's main, which print version 0.0.0. It is
// the last run that checked the same Storybook, sb11, on Linux and on the Windows host: later runs check Windows only
// inside WSL. GitHub keeps a run's logs for 90 days, so these links stop showing the output around 2027-02-23: pick a
// newer green run of `main` then and change this file only.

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
   * The line visual-check printed at the end of `test`.
   */
  result: string
}

/**
 * The run the landing page links to and takes its CI numbers from: the same 108 snapshots of sb11, with 4 workers, on
 * Linux and on Windows. The hero links the run's page, which shows every job passing to a visitor who isn't signed in
 * to GitHub; a job's page shows its log only after signing in.
 * @public
 */
export const ciRun = {
  url: 'https://github.com/visual-check/test-apps/actions/runs/45688077793',
  date: '2026-11-25',
  linux: {
    name: 'sb11 (ubuntu-24.04)',
    url: 'https://github.com/visual-check/test-apps/actions/runs/45688077793/job/139468594011',
    machine: 'A GitHub-hosted ubuntu-24.04 runner',
    result: '108 passed · 13.0s',
  },
  windows: {
    name: 'sb11 (windows-2025)',
    url: 'https://github.com/visual-check/test-apps/actions/runs/45688077793/job/139468593988',
    machine: 'A GitHub-hosted Windows Server 2025 runner, with Docker Desktop',
    result: '108 passed · 15.6s',
  },
} as const satisfies { url: string; date: string; linux: CiJob; windows: CiJob }
