import { cn } from '@visual-check/design-system/class-names'
import { PackageManagerCommand } from '@visual-check/design-system/code-block'
import type { ReactNode } from 'react'
import type { CheckRun, RunFailure } from '@/landing/data/check-run'
import { buttonDiff } from '@/landing/pictures/button-diff/button-diff'
import styles from './agent-chat.module.css'

/**
 * The agent chat's props: the run the agent's skill makes, the Storybook it reuses and the change it made.
 * @public
 */
export interface AgentChatProps {
  /**
   * The run of the check the skill's runner makes, the same as the other demos'.
   */
  run: CheckRun
  /**
   * The Storybook the runner found running, and reused.
   */
  storybook: {
    /**
     * Its name in the config, such as `design-system`.
     */
    name: string
    /**
     * Its URL, such as `http://127.0.0.1:6007`.
     */
    url: string
  }
  /**
   * The change the agent makes: the file whose line `buttonDiff` it changes.
   */
  change: {
    /**
     * The file, such as `packages/design-system/src/button/button.tsx`.
     */
    file: string
  }
}

/**
 * What the reader asks the agent for: the change the padding makes, wider and a little shorter.
 */
const ask = 'Make the buttons a bit wider and a little shorter.'

/**
 * The command the skill's runner script runs, from `SKILL.md`.
 */
const runnerCommand = 'node .agents/skills/visual-check/scripts/run.mjs test'

const pixels = new Intl.NumberFormat('en-GB')

/**
 * Code inside a message.
 */
function Code({
  children,
}: {
  /**
   * The code.
   */
  children: ReactNode
}) {
  return <code className={styles.code}>{children}</code>
}

/**
 * A message from the reader or the agent: who sent it, then what it says.
 */
function Message({
  from,
  children,
}: {
  /**
   * Who sent it.
   */
  from: 'You' | 'Agent'
  /**
   * What it says: paragraphs and lists, or the reader's text.
   */
  children: ReactNode
}) {
  return (
    <div data-step="" className={cn(styles.message, from === 'You' && styles.mine)}>
      {/* The space keeps the name and the message apart in the text; the block doesn't lay it out. */}
      <span className={styles.from}>{from}</span> {children}
    </div>
  )
}

/**
 * A tool the agent calls, as its chat shows it: the tool's name and what it acts on, then its output, a line each. A
 * command's output is on the code ground, as a terminal's. A diff is on the chat's own ground, its lines in
 * visual-check's diff colours for a page ground, as the problem section's code review shows the same change, so the
 * two read alike in both themes.
 */
function Tool({
  name,
  target,
  diff = false,
  children,
}: {
  /**
   * The tool's name, such as `Edit`.
   */
  name: string
  /**
   * What it acts on: a file, or a command.
   */
  target: string
  /**
   * Whether its output is a diff.
   */
  diff?: boolean
  /**
   * The output lines, each a span. A line with `data-step` prints on its own, after the call.
   */
  children: ReactNode
}) {
  return (
    <div
      data-step=""
      className={cn(diff ? 'border border-subtle text-primary' : 'bg-code text-code', styles.tool, diff && styles.diff)}
    >
      <div className={cn(diff ? 'text-muted' : 'text-code-muted', styles.toolHead)}>
        <b className={diff ? 'text-cyan' : 'text-code-cyan'}>{name}</b> {target}
      </div>
      <div className={styles.toolOutput}>{children}</div>
    </div>
  )
}

/**
 * A story that changed, as the agent reports it, in the shape `SKILL.md` asks for: the story, then the pixels that
 * changed in each of its modes, "no mode" for the default capture, with a thousands separator as the problem section
 * writes them.
 */
function StoryItem({
  failures,
}: {
  /**
   * The story's failures, one per mode, in the run's order.
   */
  failures: readonly RunFailure[]
}) {
  const changes = failures.map(
    (failure, index) =>
      `${pixels.format(failure.pixels)}${index === 0 ? ' pixels changed' : ''} ${failure.mode === '' ? 'with no mode' : `in ${failure.mode}`}`,
  )

  return (
    <li>
      <Code>{failures[0]?.story}</Code>: {changes.join(', ')}.
    </li>
  )
}

/**
 * The run's failures grouped by story, in the run's order.
 */
function byStory(failures: readonly RunFailure[]): RunFailure[][] {
  const stories = new Map<string, RunFailure[]>()

  for (const failure of failures) {
    stories.set(failure.story, [...(stories.get(failure.story) ?? []), failure])
  }

  return [...stories.values()]
}

/**
 * The folder of a visual diff's path.
 */
function folderOf(path: string): string {
  return `${path.split('/').slice(0, -1).join('/')}/`
}

/**
 * The agent demo's picture, prototype F's (f.html › .d-agent, .d-msg*, .d-tool*): a coding agent's chat in the
 * reader's repo. The reader asks for the Button's change, the agent edits the stylesheet, runs visual-check through
 * the skill's runner script, and reports the run as `SKILL.md` asks, with the update command in the reader's package
 * manager. It is a picture of the agent's UI; the runner's lines and the report are visual-check's words. Server-only
 * markup in its end state, for a `SceneStage`: the agent scene hides each step (`data-step`) with `data-pending`,
 * types the request into the empty field, then shows the steps in turn. Every step keeps its place while it waits,
 * so the chat never resizes.
 * @public
 */
export function AgentChat({ run, storybook, change }: AgentChatProps) {
  const stylesheet = change.file.split('/').at(-1)
  const code = (text: string) => text.trimStart()

  return (
    <div
      data-ui=""
      className={cn('overflow-hidden rounded-lg border border-subtle bg-raised text-primary', styles.chat)}
    >
      <div className={styles.head}>
        <span>Agent session</span> <span className={styles.folder}>{run.folder}</span>
      </div>
      <div className={styles.log}>
        <Message from="You">
          <span data-ask="">{ask}</span>
        </Message>
        <Message from="Agent">
          <p>
            I'll change the padding in <Code>{stylesheet}</Code>.
          </p>
        </Message>
        <Tool diff name="Edit" target={change.file}>
          <span className="bg-diff-removed text-diff-removed">{`−  ${code(buttonDiff.before)}`}</span>
          <span className="bg-diff-added text-diff-added">{`+  ${code(buttonDiff.after)}`}</span>
        </Tool>
        <Tool name="Run" target={runnerCommand}>
          <span data-step="" className="text-code-muted">
            Reused Storybook {storybook.name}, which was already running at {storybook.url}.
          </span>
          <span data-step="" className="text-code-muted">
            exit 1
          </span>
        </Tool>
        <Message from="Agent">
          <p>
            visual-check ran on {run.snapshots} affected snapshots: {run.passed} passed and {run.failures.length}{' '}
            changed.
          </p>
          <ul>
            {byStory(run.failures).map((failures) => (
              <StoryItem key={failures[0]?.story} failures={failures} />
            ))}
          </ul>
          <p>
            Their visual diffs are in <Code>{folderOf(run.failures[0]?.diff ?? '')}</Code>. All of them come from my
            padding change in <Code>{stylesheet}</Code>. If they're intended, run{' '}
            <Code>
              <PackageManagerCommand action="update" />
            </Code>
            ; I won't run it without your OK. There are no missing baselines, orphans or flaky snapshots. I reused
            Storybook {storybook.name} at {storybook.url}.
          </p>
        </Message>
      </div>
      <div aria-hidden="true" className={styles.compose}>
        <span className={styles.field}>
          <span data-field="" className={styles.typed} />
        </span>{' '}
        <span className={styles.send}>Send</span>
      </div>
    </div>
  )
}
