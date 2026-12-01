// The CI run the hero's "See a real CI run" links to: run 46734004021 of visual-check/visual-check's CI workflow, for
// the push of 9a597d89 to feat/102-docs-site, 2026-12-01. Its job "Own design system and site Storybooks"
// (`own-design-storybooks` in .github/workflows/ci.yml) builds this repo's two Storybooks, serves them and checks each
// with visual-check built from the same commit, which prints version 0.2.1, on a GitHub-hosted ubuntu-24.04 runner
// with 4 workers. Its log says `82 passed · 6.4s` for the design system's and `129 passed · 14.0s` for the site's.
// GitHub keeps a run's logs for 90 days, so the job's log stops showing that output around 2027-03-01: pick a newer
// green run of the job then and change this file only.

/**
 * One Storybook the job checked, and the result line visual-check printed for it.
 */
interface CheckedStorybook {
  /**
   * The Storybook's name in its config.
   */
  name: string
  /**
   * The snapshots that passed, from the line visual-check printed at the end of `test`.
   */
  passed: number
  /**
   * The seconds `test` took, from the same line.
   */
  seconds: number
}

/**
 * The CI run of our own Storybooks the hero links to: the run's page, which shows every job to a visitor who isn't
 * signed in to GitHub, and the job that checked the design system's Storybook and the site's, whose log shows after
 * signing in.
 * @public
 */
export const ownCiRun = {
  url: 'https://github.com/visual-check/visual-check/actions/runs/46734004021',
  date: '2026-12-01',
  job: {
    name: 'Own design system and site Storybooks',
    url: 'https://github.com/visual-check/visual-check/actions/runs/46734004021/job/142952787966',
    workers: 4,
  },
  storybooks: [
    { name: 'design-system', passed: 82, seconds: 6.4 },
    { name: 'docs', passed: 129, seconds: 14.0 },
  ],
} as const satisfies {
  url: string
  date: string
  job: { name: string; url: string; workers: number }
  storybooks: readonly CheckedStorybook[]
}
