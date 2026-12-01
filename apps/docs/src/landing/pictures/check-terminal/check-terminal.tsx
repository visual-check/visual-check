import { cn } from '@visual-check/design-system/class-names'
import { CodeBlock, PackageManagerCommand, Prompt, Tone } from '@visual-check/design-system/code-block'
import type { CSSProperties, ReactNode } from 'react'
import type { CheckRun, RunFailure } from '@/landing/data/check-run'
import { spinnerAttributes, TerminalLine } from '@/landing/pictures/terminal-parts/terminal-parts'
import styles from './check-terminal.module.css'

/**
 * A line of output's props.
 */
interface LineProps {
  /**
   * The line's text, in the code tones.
   */
  children: ReactNode
  /**
   * Marks a line the live reporter prints above its spinner while the run goes.
   */
  failure?: boolean
}

/**
 * One line of output, which the terminal scene prints in turn.
 */
function Line({ failure, children }: LineProps) {
  return <TerminalLine data={failure ? { 'data-failure': '' } : undefined}>{children}</TerminalLine>
}

/**
 * The run output's props.
 * @public
 */
export interface RunOutputProps {
  /**
   * The run.
   */
  run: CheckRun
  /**
   * Adds the failures' block before the counts, as `test` prints it at the end of a run.
   */
  failuresBlock?: boolean
}

/**
 * What the check script prints for the run, in the CLI's words and the code tones: its first line, a `✗` line per
 * snapshot that differs in the order they printed, optionally the failures' block in the Storybook's order, then the
 * counts and the report's path. A line each, for a code block.
 * @public
 */
export function RunOutput({ failuresBlock, run }: RunOutputProps) {
  return (
    <>
      <Line>
        <Tone tone="comment">{run.header}</Tone>
      </Line>
      {run.printed.map((failure) => (
        <Line key={failure.snapshot} failure>
          <Tone tone="keyword">✗</Tone>
          {` ${failure.snapshot}  `}
          <Tone tone="keyword">{`differs: ${failure.message}`}</Tone>
        </Line>
      ))}
      {failuresBlock ? (
        <>
          <Line>{`── ${run.failures.length} failures ──`}</Line>
          {run.failures.map((failure) => (
            <FailureBlock key={failure.snapshot} failure={failure} />
          ))}
        </>
      ) : null}
      <Line>
        {`${run.passed} passed · `}
        <Tone tone="keyword">{`${run.failures.length} differs`}</Tone>
        {` · ${run.seconds}s`}
      </Line>
      <Line>
        <Tone tone="comment">{`Report: ${run.report}`}</Tone>
      </Line>
    </>
  )
}

/**
 * A failure's props.
 */
interface FailureBlockProps {
  /**
   * The snapshot that differs.
   */
  failure: RunFailure
}

/**
 * One failure in the block at the end of a run: the snapshot, what changed, and its visual diff's path.
 */
function FailureBlock({ failure }: FailureBlockProps) {
  return (
    <>
      <Line>{failure.snapshot}</Line>
      <Line>
        {'  '}
        <Tone tone="keyword">{`differs: ${failure.message}`}</Tone>
      </Line>
      <Line>
        <Tone tone="comment">{`  diff: ${failure.diff}`}</Tone>
      </Line>
    </>
  )
}

/**
 * The terminal's props.
 * @public
 */
export interface CheckTerminalProps {
  /**
   * The run it shows.
   */
  run: CheckRun
  /**
   * How many lines the terminal's screen shows, at most: the output scrolls under it, as a terminal's does.
   */
  rows?: number
}

/**
 * The lines the terminal prints: the command, the first line, a line per failure as it prints and three per failure
 * in the end block, the block's rule, the counts and the report's path.
 */
function lineCountOf(run: CheckRun): number {
  return 5 + run.printed.length + run.failures.length * 3
}

/**
 * The terminal demo's picture, prototype F's: the check script run in a terminal, in the reader's package manager,
 * with visual-check's output for the run. It is a code block, visual-check's own. Its screen is `rows` lines tall and
 * shows the end of the output, as a terminal does once the run has ended. Server-only markup in its end state, for a
 * `SceneStage`: the terminal scene empties the command and hides each line with `data-pending`, then types the
 * command, runs the live reporter's spinner (`data-spinner`, hidden at rest, which carries the run's totals and when
 * each failure prints) and prints the lines, moving the session so the last one printed shows.
 * @public
 */
export function CheckTerminal({ run, rows = 15 }: CheckTerminalProps) {
  const lines = lineCountOf(run)

  return (
    <CodeBlock title={`Terminal · ${run.folder}`} note="zsh">
      <span
        data-screen=""
        data-rows={Math.min(rows, lines)}
        style={{ '--rows': Math.min(rows, lines), '--lines': lines } as CSSProperties}
        className={styles.screen}
      >
        <span data-session="" className={styles.session}>
          <span data-line="" className="block">
            <Prompt />
            <span data-command="">
              <PackageManagerCommand action="check" />
            </span>
          </span>
          <RunOutput failuresBlock run={run} />
          <span
            aria-hidden="true"
            data-printed-at={run.printedAt.join(' ')}
            {...spinnerAttributes(run)}
            className={cn('text-code-muted', styles.spinner)}
          />
        </span>
      </span>
    </CodeBlock>
  )
}
