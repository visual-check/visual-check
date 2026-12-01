import { cn } from '@visual-check/design-system/class-names'
import type { CheckRun, StepSummary as StepSummaryData } from '@/landing/data/check-run'
import {
  type CheckState,
  type ChecksSummary,
  checkStates,
  checksSummaries,
} from '@/landing/scenes/pull-request-page/pull-request-steps'
import styles from './pull-request-page.module.css'

/**
 * The pull request page's props.
 * @public
 */
export interface PullRequestPageProps {
  /**
   * The run whose CI job's step summaries it shows.
   */
  run: CheckRun
}

/**
 * How GitHub shows a check's state.
 */
interface StateWords {
  /**
   * The glyph in the check's circle.
   */
  glyph: string
  /**
   * The word under the check's name.
   */
  word: string
}

/**
 * GitHub's glyph and word for each state of a check.
 */
const stateWords: Record<CheckState, StateWords> = {
  queued: { glyph: '○', word: 'Queued' },
  running: { glyph: '◌', word: 'In progress' },
  passed: { glyph: '✓', word: 'Successful' },
  failed: { glyph: '✕', word: 'Failing' },
}

/**
 * A job of the run, as GitHub lists it.
 */
interface Check {
  /**
   * The job's name, after its workflow's.
   */
  name: string
  /**
   * Its state at the end of the run.
   */
  state: CheckState
  /**
   * Whether its row links to the job's details: the failing one's does.
   */
  details?: boolean
}

/**
 * GitHub's line over the checks at one point of the run.
 */
interface SummaryLine {
  /**
   * The state its glyph shows.
   */
  state: CheckState
  /**
   * The line itself.
   */
  title: string
  /**
   * The count of checks in each state, under it.
   */
  detail: string
}

const stillRunning = "Some checks haven't completed yet"

/**
 * GitHub's line over the checks at each point of the run.
 */
const summaries: Record<ChecksSummary, SummaryLine> = {
  queued: { state: 'queued', title: stillRunning, detail: '4 queued checks' },
  started: { state: 'running', title: stillRunning, detail: '2 in progress and 2 queued checks' },
  'one-passed': { state: 'running', title: stillRunning, detail: '1 in progress, 2 queued, and 1 successful check' },
  'two-passed': { state: 'running', title: stillRunning, detail: '2 in progress and 2 successful checks' },
  'three-passed': { state: 'running', title: stillRunning, detail: '1 in progress and 3 successful checks' },
  failed: { state: 'failed', title: 'Some checks were not successful', detail: '1 failing and 3 successful checks' },
}

/**
 * The stacked words' props.
 */
interface StateVariantsProps {
  /**
   * The state shown at rest.
   */
  state: CheckState
  /**
   * Which of the state's words: its glyph or its word.
   */
  part: 'glyph' | 'word'
  /**
   * The group's classes.
   */
  className: string | undefined
}

/**
 * A check's glyph or word in every state, stacked, with the end state's current. Its row's `data-state` colours the
 * glyph.
 */
function StateVariants({ state, part, className }: StateVariantsProps) {
  return (
    <span aria-hidden={part === 'glyph' ? true : undefined} data-variants={part} className={className}>
      {checkStates.map((each) => (
        <span key={each} data-variant={each} data-current={each === state ? '' : undefined} className={styles.variant}>
          {stateWords[each][part]}
        </span>
      ))}
    </span>
  )
}

/**
 * The step summary's props.
 */
interface StepSummaryProps extends PullRequestPageProps {
  /**
   * The failing job's name.
   */
  job: string
}

/**
 * What visual-check's step summary says under the counts when a snapshot differs.
 */
const updateAdvice =
  'If the changes are intended, update the baselines on your machine: with Storybook running and Docker up, run '

/**
 * One step's summary, which visual-check writes: the run's heading and counts, then, when a snapshot differs, how to
 * update the baselines and a table of the snapshots that differ. Each line waits in `data-pending` until the scene
 * prints it. The table scrolls inside the summary on a narrow page, so the scroller takes focus.
 */
function SummaryPart({
  summary,
}: {
  /**
   * The step's summary.
   */
  summary: StepSummaryData
}) {
  return (
    <>
      <p data-line="" className={styles.summaryHeading}>
        {summary.heading}
      </p>
      <p data-line="">{summary.counts}</p>
      {summary.failures.length === 0 ? null : (
        <>
          <p data-line="">
            {updateAdvice}
            <code>visual-check update</code>, then commit the baselines it writes and deletes.
          </p>
          <p data-line="">
            <strong>Failures</strong>
          </p>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area must take focus, so a keyboard can scroll it. */}
          <section data-line="" aria-label="Failures" tabIndex={0} className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {/* Soft hyphens let the longest headers break on a phone (see the stylesheet), so the message stays in view. */}
                  <th>Story&shy;book</th>
                  <th>Story</th>
                  <th>Mode</th>
                  <th>Status</th>
                  <th>Mes&shy;sage</th>
                </tr>
              </thead>
              <tbody>
                {summary.failures.map((failure) => (
                  <tr key={failure.snapshot}>
                    <td>{failure.storybook}</td>
                    <td className={styles.story}>{failure.story}</td>
                    <td>{failure.mode}</td>
                    <td className={styles.differs}>differs</td>
                    <td>{failure.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  )
}

/**
 * The failing job's summary: a part per step that ran visual-check, the design system's check and then the site's.
 */
function StepSummary({ run, job }: StepSummaryProps) {
  return (
    <div data-summary-box="" className={styles.summary}>
      <span className={styles.job}>{job} · Summary</span>
      {run.summaries.map((summary, index) => (
        // The parts' headings are alike, so their place tells them apart.
        // biome-ignore lint/suspicious/noArrayIndexKey: the summaries never move.
        <SummaryPart key={index} summary={summary} />
      ))}
    </div>
  )
}

/**
 * The pull request demo's picture, prototype F's (f.html › .d-pr): GitHub's pull request page on its Checks tab, for a
 * pull request that makes the change to this repo, with four of the jobs of its CI workflow. Three pass; the job that
 * checks the design system's Storybook and the site's fails, and its step summary has visual-check's part for each:
 * the design system's lists the snapshots that differ, the site's that all passed. It is a picture of GitHub's UI,
 * whose tabs screen readers skip; the step summary is visual-check's words. Server-only markup in its end state, for a
 * `SceneStage`: the pull request scene queues every check and hides the summary, then runs the checks
 * (scenes/pull-request-page/pull-request-steps.ts), presses the failing one and prints its summary line by line. The
 * summary keeps its place while hidden, so the page never resizes.
 * @public
 */
export function PullRequestPage({ run }: PullRequestPageProps) {
  const failing = 'Own design system and site Storybooks'
  const checks: Check[] = [
    { name: 'CI / Lockstep versions', state: 'passed' },
    { name: `CI / ${failing}`, state: 'failed', details: true },
    { name: 'CI / Pack / Pack', state: 'passed' },
    { name: 'CI / Code', state: 'passed' },
  ]

  return (
    <div
      data-ui=""
      data-pull-request=""
      className={cn('overflow-hidden rounded-lg border border-subtle bg-raised text-primary', styles.page)}
    >
      <div className={styles.head}>
        <p className={styles.title}>Wider, shorter default buttons</p>
        <p className={styles.meta}>
          <b className={styles.open}>Open</b> · wants to merge 1 commit into <code>main</code> from{' '}
          <code>wider-buttons</code>
        </p>
      </div>
      <div aria-hidden="true" className={styles.tabs}>
        <span>Conversation</span> <span>Commits 1</span> <span className={styles.activeTab}>Checks 4</span>{' '}
        <span>Files changed 1</span>
      </div>
      <div className={styles.body}>
        <div className={styles.checks}>
          <div data-checks-head="" className={styles.checksHead}>
            {checksSummaries.map((name) => {
              const summary = summaries[name]

              return (
                <div
                  key={name}
                  data-variant={name}
                  data-current={name === 'failed' ? '' : undefined}
                  data-state={summary.state}
                  className={cn(styles.variant, styles.summaryLine)}
                >
                  <span aria-hidden="true" className={styles.glyph}>
                    {stateWords[summary.state].glyph}
                  </span>{' '}
                  <b>{summary.title}</b> <small>{summary.detail}</small>
                </div>
              )
            })}
          </div>
          <ul className={styles.checkList}>
            {checks.map((check) => (
              <li key={check.name} data-check="" data-state={check.state} className={styles.check}>
                <StateVariants state={check.state} part="glyph" className={styles.glyph} />{' '}
                <span className={styles.checkName}>{check.name}</span>{' '}
                <StateVariants state={check.state} part="word" className={styles.checkState} />
                {check.details ? (
                  <>
                    {' '}
                    <span className={styles.details}>Details</span>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
        <StepSummary run={run} job={failing} />
      </div>
    </div>
  )
}
