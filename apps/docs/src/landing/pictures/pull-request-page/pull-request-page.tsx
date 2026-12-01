import { cn } from '@visual-check/design-system/class-names'
import type { CheckRun } from '@/landing/data/check-run'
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
   * The run whose failing shard's step summary it shows.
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
   * The calling job's name, then the reusable workflow's job's.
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
  planned: { state: 'running', title: stillRunning, detail: '1 in progress, 2 queued, and 1 successful check' },
  sharding: { state: 'running', title: stillRunning, detail: '2 in progress and 2 successful checks' },
  finishing: { state: 'running', title: stillRunning, detail: '1 in progress and 3 successful checks' },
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
 * The failing shard's step summary, which visual-check writes: the run's heading and counts, then a table of the
 * stories that differ, then the report artifact. Each line waits in `data-pending` until the scene prints it. The
 * table scrolls inside the summary on a narrow page, so the scroller takes focus.
 */
function StepSummary({ run, job }: StepSummaryProps) {
  const { shard, failures } = run

  return (
    <div data-summary-box="" className={styles.summary}>
      <span className={styles.job}>{job} · Summary</span>
      <p data-line="" className={styles.summaryHeading}>
        {shard.heading}
      </p>
      <p data-line="">
        {shard.passed} passed · {failures.length} differs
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
            {failures.map((failure) => (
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
      <p data-line="">
        <strong>Report:</strong>{' '}
        <span className={styles.link}>
          visual-check-report-{shard.index}-of-{shard.count}
        </span>{' '}
        (zipped <code>report.json</code> and images)
      </p>
    </div>
  )
}

/**
 * The pull request demo's picture, prototype F's (f.html › .d-pr): GitHub's pull request page on its Checks tab, where
 * visual-check's reusable workflow has run. Its plan and consistency check passed, then one of its two shards failed,
 * and that shard's step summary lists the stories that differ. It is a picture of GitHub's UI, whose tabs screen
 * readers skip; the step summary is visual-check's words. Server-only markup in its end state, for a `SceneStage`: the
 * pull request scene queues every check and hides the summary, then runs the checks in the workflow's order
 * (scenes/pull-request-page/pull-request-steps.ts), presses the failing one and prints its summary line by line. The
 * summary keeps its place while hidden, so the page never resizes.
 * @public
 */
export function PullRequestPage({ run }: PullRequestPageProps) {
  const failing = `Shard ${run.shard.index} of ${run.shard.count}`
  const checks: Check[] = [
    { name: 'visual / Plan', state: 'passed' },
    { name: `visual / ${failing}`, state: 'failed', details: true },
    { name: `visual / Shard 2 of ${run.shard.count}`, state: 'passed' },
    { name: 'visual / Consistency check', state: 'passed' },
  ]

  return (
    <div
      data-ui=""
      data-pull-request=""
      className={cn('overflow-hidden rounded-lg border border-subtle bg-raised text-primary', styles.page)}
    >
      <div className={styles.head}>
        <p className={styles.title}>
          Roomier buttons <span className={styles.number}>#482</span>
        </p>
        <p className={styles.meta}>
          <b className={styles.open}>Open</b> · wants to merge 1 commit into <code>main</code> from{' '}
          <code>roomier-buttons</code>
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
