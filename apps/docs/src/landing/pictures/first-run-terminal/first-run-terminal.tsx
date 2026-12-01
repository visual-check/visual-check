import { CodeBlock, PackageManagerCommand, Prompt, Tone } from '@visual-check/design-system/code-block'
import { type CommandAction, type PackageManager, packageManagers } from '@visual-check/design-system/package-manager'
import type { CSSProperties, ReactNode } from 'react'
import type { FirstRun, StorybookAnswers } from '@/landing/data/first-run'
import { spinnerAttributes, TerminalLine } from '@/landing/pictures/terminal-parts/terminal-parts'
import {
  type FirstRunChapter,
  setupDurationOf,
  setupStepGlyphs,
} from '@/landing/scenes/first-run-terminal/first-run-steps'
import { durationOf } from '@/landing/scenes/runtime/live-spinner'
import styles from './first-run-terminal.module.css'

/**
 * The first-run terminal's props.
 * @public
 */
export interface FirstRunTerminalProps extends FirstRun {
  /**
   * How many lines the terminal's screen shows: the session scrolls under it, as a terminal does.
   */
  rows: number
  /**
   * How many it shows on phones, below the site's 768px breakpoint: `rows` or fewer.
   */
  phoneRows?: number
}

/**
 * The lines after the update script's last baseline line: its report's path, then the check script's command, first
 * line, counts and report's path.
 */
const linesAfterBaselines = 5

/**
 * A text part's props.
 */
interface PartProps {
  /**
   * The text.
   */
  children: ReactNode
}

/**
 * Bold, as the CLI's terminal UI sets its headings and the question asked.
 */
function Bold({ children }: PartProps) {
  return <span className="font-bold">{children}</span>
}

/**
 * What the CLI draws in its accent colour, cyan: glyphs, and the folders, names, paths and URLs in its words.
 */
function Accent({ children }: PartProps) {
  return <Tone tone="string">{children}</Tone>
}

/**
 * What the CLI dims.
 */
function Dim({ children }: PartProps) {
  return <Tone tone="comment">{children}</Tone>
}

/**
 * A blank line.
 */
function Blank() {
  return <TerminalLine> </TerminalLine>
}

/**
 * The shell prompt and a command the scene types, in every package manager's form.
 */
function CommandLine({
  action,
}: {
  /**
   * The command.
   */
  action: CommandAction
}) {
  return (
    <TerminalLine>
      <Prompt />
      <span data-command="">
        <PackageManagerCommand action={action} />
      </span>
    </TerminalLine>
  )
}

/**
 * A text in every package manager's form, each a `data-pm-variant` span, of which design-system.css shows the reader's.
 */
function PackageManagerForms({
  formOf,
}: {
  /**
   * The text in one package manager's form.
   */
  formOf: (packageManager: PackageManager) => string
}) {
  return packageManagers.map((packageManager) => (
    <span key={packageManager} data-pm-variant={packageManager}>
      {formOf(packageManager)}
    </span>
  ))
}

/**
 * One of init's questions, as it asks it and as it shows once answered.
 */
interface Question {
  /**
   * The question's words, as the answered line shows them, dim.
   */
  text: string
  /**
   * The question as it is asked, with the folder or name in it in the accent colour.
   */
  ask: ReactNode
  /**
   * The line under the question that helps answer it.
   */
  hint: string
  /**
   * The answer, the default each time: a text, or yes for a yes or no question.
   */
  answer: string
  /**
   * Whether it is a yes or no question.
   */
  confirm: boolean
}

/**
 * The questions init asks for one Storybook in a workspace package, in its order and words (`packages/cli/src/init/`):
 * none about the package manager, which the lockfile names, and the addon's, since the Storybook is on version 10.
 */
function questionsOf({ folder, name, url }: StorybookAnswers): Question[] {
  const script = (command: string, hint: string, answer: string) => ({
    text: `Name of the script that runs visual-check ${command}`,
    ask: `Name of the script that runs visual-check ${command}`,
    hint,
    answer,
    confirm: false,
  })

  return [
    {
      text: `Name of the Storybook in ${folder}`,
      ask: (
        <>
          Name of the Storybook in <Accent>{folder}</Accent>
        </>
      ),
      hint: 'What the config and the report call this Storybook.',
      answer: name,
      confirm: false,
    },
    {
      text: `URL of ${name}`,
      ask: (
        <>
          URL of <Accent>{name}</Accent>
        </>
      ),
      hint: 'Where visual-check opens it, locally and in CI. Use 127.0.0.1, not localhost.',
      answer: url,
      confirm: false,
    },
    script('test', 'Compares each story with its baseline.', 'visual:check'),
    script('update', 'Writes the baselines.', 'visual:update'),
    {
      text: 'Install the agent skill?',
      ask: 'Install the agent skill?',
      hint: 'Teaches a coding agent to run visual-check and report what changed.',
      answer: 'yes',
      confirm: true,
    },
    {
      text: `Add the Storybook addon to ${name}?`,
      ask: (
        <>
          Add the Storybook addon to <Accent>{name}</Accent>?
        </>
      ),
      hint: 'Check and update the open story from inside Storybook.',
      answer: 'yes',
      confirm: true,
    },
  ]
}

/**
 * The CLI's progress bar, 20 cells wide, the share done filled in the accent colour and the rest dim, for a count of
 * `total`.
 */
function barCellsOf(done: number, total: number) {
  const filled = Math.round((done / total) * 20)

  return { filled: '━'.repeat(filled), empty: '─'.repeat(20 - filled) }
}

/**
 * The answer's field, with the default in it, dim, and the cursor on its first character; or for a yes or no
 * question, yes chosen.
 */
function AnswerField({
  question,
}: {
  /**
   * The question.
   */
  question: Question
}) {
  if (question.confirm) {
    return (
      <>
        <Bold>
          <Accent>● Yes</Accent>
        </Bold>
        {'  '}
        <Dim>○ No</Dim>
      </>
    )
  }

  return (
    <Dim>
      <span className={styles.cursor}>{question.answer.slice(0, 1)}</span>
      {question.answer.slice(1)} (default)
    </Dim>
  )
}

/**
 * The question init is asking, in place of the answered line it becomes and the three lines under it: the bar of the
 * questions answered, the question, its hint and the answer's field. The scene shows it with `data-asking` and sets
 * `--asking`, the question's place, which moves it down a line per answer, and picks its words (`showVariant`). It
 * shows only while the scene plays, and the answered lines say what it asked, so it is hidden from assistive
 * technology.
 */
function AskedQuestion({
  questions,
}: {
  /**
   * Every question, in order.
   */
  questions: Question[]
}) {
  return (
    <span aria-hidden="true" data-question="" className={styles.question}>
      {questions.map((question, index) => {
        const bar = barCellsOf(index, questions.length)

        return (
          <span key={question.text} data-variant={String(index)}>
            <span className="block">
              <Accent>{bar.filled}</Accent>
              <Dim>{bar.empty}</Dim> Step {index + 1} of {questions.length}
            </span>
            <span className="block">
              <Accent>?</Accent> <Bold>{question.ask}</Bold>
            </span>
            <span className="block">
              {'  '}
              <Dim>{question.hint}</Dim>
            </span>
            <span className="block">
              <Accent>›</Accent> <AnswerField question={question} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

/**
 * One of init's setup steps.
 */
interface SetupStepRun {
  /**
   * Its title.
   */
  title: string
  /**
   * How long it took in a real run, in tenths of a second.
   */
  tenths: number
  /**
   * The command it runs, which shows dim under it while it runs, in each package manager's form, or none.
   */
  command?: (packageManager: PackageManager) => string
}

/**
 * How each package manager adds dev dependencies at the workspace's root, with init's exact flag: pnpm's and Yarn 1's
 * need their workspace-root flag there (`packages/cli/src/init/package-manager.ts`).
 */
const addAtRoot: Record<PackageManager, string> = {
  npm: 'npm install --save-dev --save-exact',
  pnpm: 'pnpm add --save-dev --save-exact -w',
  yarn: 'yarn add --dev --exact -W',
  bun: 'bun add --dev --exact',
}

/**
 * How each package manager adds dev dependencies to a workspace package, with init's exact flag: npm's runs at the root
 * and names the package's folder; the others run in the folder.
 */
function addToPackage(packageManager: PackageManager, folder: string): string {
  return packageManager === 'npm'
    ? `npm install --save-dev --save-exact --workspace ${folder}`
    : addAtRoot[packageManager].replace(/ -[wW]$/, '')
}

/**
 * How each package manager runs a package's bin.
 */
const runInstalledBin: Record<PackageManager, string> = {
  npm: 'npx',
  pnpm: 'pnpm exec',
  yarn: 'yarn exec',
  bun: 'bunx',
}

/**
 * init's setup steps for a Storybook in a workspace package, in its order and words, with the time each took in a
 * real first run (how: the header of the landing data's example-run.ts), in tenths of a second: the CLI and the browser at the
 * workspace's root, then the Storybook package and the addon in the Storybook's package, the addon added to its
 * config, then the check for unlisted dependencies.
 */
function setupStepsOf(storybook: StorybookAnswers, version: string, browser: string): SetupStepRun[] {
  const addon = `@visual-check/storybook-addon@${version}`

  return [
    { title: 'Write the files and scripts', tenths: 0 },
    {
      title: "Install visual-check's packages",
      tenths: 22,
      command: (packageManager) => `${addAtRoot[packageManager]} @visual-check/cli@${version}`,
    },
    {
      title: 'Install the browser package',
      tenths: 17,
      command: (packageManager) => `${addAtRoot[packageManager]} @visual-check/chromium@${browser}`,
    },
    {
      title: `Install visual-check's packages in ${storybook.folder}`,
      tenths: 33,
      command: (packageManager) =>
        `${addToPackage(packageManager, storybook.folder)} @visual-check/storybook@${version} ${addon}`,
    },
    {
      title: `Add the Storybook addon to ${storybook.name}`,
      tenths: 48,
      command: (packageManager) => `${runInstalledBin[packageManager]} storybook add ${addon} --yes --skip-install`,
    },
    { title: 'Check for unlisted dependencies', tenths: 3 },
  ]
}

/**
 * A setup step's line, done at rest: its glyph and title in the accent colour, then its time, dim. The scene sets
 * `data-state` (`setupStepStates`), which the CSS colours, and changes the glyph and the time; `data-tenths` is the
 * time the scene counts up to.
 */
function SetupStep({ title, tenths }: SetupStepRun) {
  return (
    <TerminalLine
      className={styles.step}
      data={{ 'data-setup-step': '', 'data-state': 'done', 'data-tenths': String(tenths) }}
    >
      <span data-glyph="">{setupStepGlyphs.done}</span> <span data-title="">{title}</span>
      <span data-time="">{` ${setupDurationOf(tenths)}`}</span>
    </TerminalLine>
  )
}

/**
 * The command of the setup step that runs, dim under its line, in place of the lines below it, which the scene moves
 * down a line meanwhile (`data-pushed`). The scene shows it with `data-running` and sets `--running`, the step's place,
 * and picks its words (`showVariant`). It is hidden from assistive technology, like the asked question.
 */
function SetupCommand({
  steps,
}: {
  /**
   * The setup steps.
   */
  steps: SetupStepRun[]
}) {
  return (
    <span aria-hidden="true" data-setup-command="" className={styles.setupCommand}>
      {steps.map(({ title, command }, index) =>
        command === undefined ? null : (
          <span key={title} data-variant={String(index)}>
            {'  '}
            <Dim>
              <PackageManagerForms formOf={command} />
            </Dim>
          </span>
        ),
      )}
    </span>
  )
}

/**
 * The bar over the setup steps, all done at rest: the cells, the count and, dim, the time taken. The scene changes
 * each part's text as the steps run.
 */
function SetupBar({
  steps,
}: {
  /**
   * The setup steps.
   */
  steps: SetupStepRun[]
}) {
  const cells = barCellsOf(steps.length, steps.length)
  const tenths = steps.reduce((sum, step) => sum + step.tenths, 0)

  return (
    <TerminalLine data={{ 'data-setup-bar': '' }}>
      <span data-filled="" className="text-code-cyan">
        {cells.filled}
      </span>
      <span data-empty="" className="text-code-muted">
        {cells.empty}
      </span>{' '}
      <span data-count="">{`${steps.length}/${steps.length}`}</span>
      <span data-elapsed="" className="text-code-muted">{` · ${setupDurationOf(tenths)}`}</span>
    </TerminalLine>
  )
}

/**
 * How each package manager runs a workspace package's script from the root (`runPackageScriptCommandOf` in
 * `packages/cli/src/init/package-manager.ts`).
 */
function runPackageScript(packageManager: PackageManager, script: string, storybook: StorybookAnswers): string {
  switch (packageManager) {
    case 'npm':
      return `npm run ${script} --workspace ${storybook.folder}`
    case 'pnpm':
      return `pnpm --filter ${storybook.packageName} run ${script}`
    case 'yarn':
      return `yarn workspace ${storybook.packageName} run ${script}`
    case 'bun':
      return `bun run --filter ${storybook.packageName} ${script}`
  }
}

/**
 * The next steps' commands: start Storybook in its package, then the two scripts init added at the root.
 */
function nextScriptsOf(storybook: StorybookAnswers) {
  return [
    {
      key: 'storybook',
      command: (packageManager: PackageManager) => runPackageScript(packageManager, 'storybook', storybook),
      text: 'Start Storybook, and keep it running',
    },
    {
      key: 'visual:update',
      command: (packageManager: PackageManager) => `${packageManager} run visual:update`,
      text: 'Write the first baselines',
    },
    {
      key: 'visual:check',
      command: (packageManager: PackageManager) => `${packageManager} run visual:check`,
      text: 'Check the stories against the baselines',
    },
  ]
}

/**
 * The next steps, as init's summary numbers them: each command in every package manager's form, padded to the longest
 * so the words after it line up, then the commit.
 */
function NextSteps({
  storybook,
}: {
  /**
   * The Storybook init set up.
   */
  storybook: StorybookAnswers
}) {
  const nextScripts = nextScriptsOf(storybook)

  return (
    <>
      {nextScripts.map(({ key, command, text }, index) => (
        <TerminalLine key={key}>
          {`  ${index + 1}  `}
          {packageManagers.map((packageManager) => {
            const line = command(packageManager)
            const width = Math.max(...nextScripts.map((next) => next.command(packageManager).length)) + 3

            return (
              <span key={packageManager} data-pm-variant={packageManager}>
                <Accent>{line}</Accent>
                {' '.repeat(width - line.length)}
              </span>
            )
          })}
          {text}
        </TerminalLine>
      ))}
      <TerminalLine>{`  ${nextScripts.length + 1}  Commit the changes, baselines included`}</TerminalLine>
    </>
  )
}

/**
 * Init's whole transcript, as the terminal holds it once init has ended: the command, the CLI's first line, each
 * question answered, the setup steps done, then what is set up and what to do next. The question being asked sits
 * over the answers, and the running step's command over the steps.
 */
function InitOutput({
  version,
  browserVersion,
  storybook,
  ciDocs,
}: Pick<FirstRun, 'version' | 'browserVersion' | 'storybook' | 'ciDocs'>) {
  const questions = questionsOf(storybook)
  const steps = setupStepsOf(storybook, version, browserVersion)

  return (
    <span data-chapter={'init' satisfies FirstRunChapter} className={styles.chapter}>
      <CommandLine action="init" />
      <TerminalLine>
        <Tone tone="string">✓</Tone>
        <Tone tone="keyword">✓</Tone> <Bold>visual-check</Bold>
        <Dim>{` init · v${version}`}</Dim>
      </TerminalLine>
      <Blank />
      <span className="relative block">
        {questions.map((question) => (
          <TerminalLine key={question.text} data={{ 'data-answer': '' }}>
            <Accent>✓</Accent> <Dim>{question.text}</Dim> <Accent>{question.answer}</Accent>
          </TerminalLine>
        ))}
        <AskedQuestion questions={questions} />
      </span>
      <Blank />
      <SetupBar steps={steps} />
      <span className="relative block">
        {steps.map((step) => (
          <SetupStep key={step.title} {...step} />
        ))}
        <SetupCommand steps={steps} />
      </span>
      <Blank />
      <TerminalLine>
        <Bold>
          <Accent>✓ visual-check is set up</Accent>
        </Bold>
      </TerminalLine>
      <TerminalLine>
        <Dim>{`· storybook add edited ${storybook.folder}/.storybook/main.ts; check its formatting.`}</Dim>
      </TerminalLine>
      <Blank />
      <TerminalLine>
        <Bold>Next</Bold>
      </TerminalLine>
      <NextSteps storybook={storybook} />
      <Blank />
      <TerminalLine>
        <Dim>
          To set options for every story, see <Accent>{`${storybook.folder}/.storybook/visual-check.ts`}</Accent>.
        </Dim>
      </TerminalLine>
      <TerminalLine>
        <Dim>
          To check only one Storybook, run the scripts in its package: <Accent>{storybook.folder}</Accent>.
        </Dim>
      </TerminalLine>
      <TerminalLine>
        <Dim>
          To run visual-check in CI, see <Accent>{ciDocs}</Accent>.
        </Dim>
      </TerminalLine>
    </span>
  )
}

/**
 * A script's output's props.
 */
interface ScriptOutputProps extends Pick<FirstRun, 'snapshots' | 'workers' | 'seconds' | 'report'> {
  /**
   * The script's chapter, which is its command.
   */
  chapter: Exclude<FirstRunChapter, 'init'>
  /**
   * The first line it prints.
   */
  header: string
  /**
   * The counts it prints when it ends.
   */
  counts: string
  /**
   * The lines it prints between the counts and the report's path, such as each baseline written.
   */
  children?: ReactNode
}

/**
 * What a script prints, after the command: its first line, the counts, then any more lines and the report's path.
 * The counts' line stacks the live reporter's spinner, which shows while the script runs (`spinnerAttributes`, empty
 * at rest), with the counts current.
 */
function ScriptOutput({ chapter, header, counts, children, report, ...run }: ScriptOutputProps) {
  return (
    <span data-chapter={chapter} className={styles.chapter}>
      <CommandLine action={chapter} />
      <TerminalLine>
        <Dim>{header}</Dim>
      </TerminalLine>
      <TerminalLine className={styles.variants} data={{ 'data-counts': '' }}>
        <span aria-hidden="true" data-variant="spinner" {...spinnerAttributes(run)} className="text-code-muted" />
        <span data-variant="done" data-current="">
          {counts}
        </span>
      </TerminalLine>
      {children}
      <TerminalLine>
        <Dim>{`Report: ${report}`}</Dim>
      </TerminalLine>
    </span>
  )
}

/**
 * The "How it works" demo's picture: one terminal session in the reader's package manager, a chapter per command
 * (`firstRunChapters`). Init asks its questions, runs its setup steps and says what to do next. With Storybook running
 * in a second tab, which the title says, the update script writes a baseline for each story, and the check script
 * finds that every story matches. It is a code block, visual-check's own, with the CLI's words and colours.
 *
 * Server-only markup in its end state, for a `SceneStage`: the screen is `rows` lines tall, `phoneRows` on phones, and
 * the session sits at its bottom, as a terminal shows it once the last command has ended. So the update script's
 * baselines are in the markup only as far as the screen shows them: the first-run scene adds the others while it plays,
 * and takes them out again at the end. It empties the commands, hides each line with `data-pending`, then types and
 * prints them, scrolling the session by transform as it fills the screen, so the stage never resizes.
 * @public
 */
export function FirstRunTerminal({
  rows,
  phoneRows = rows,
  folder,
  headers,
  baselines,
  baselinesDir,
  ...run
}: FirstRunTerminalProps) {
  return (
    <CodeBlock
      title={
        <>
          Terminal · {folder}
          <span data-cue="" className={styles.cue}>
            {' '}
            · Storybook running in tab 2
          </span>
        </>
      }
      note="zsh"
    >
      <span
        data-screen=""
        data-rows={rows}
        style={{ '--rows': rows, '--phone-rows': phoneRows } as CSSProperties}
        className={styles.screen}
      >
        <span data-session="" className={styles.session}>
          <InitOutput {...run} />
          <ScriptOutput chapter="update" header={headers.update} counts={`${baselines.length} written`} {...run}>
            {baselines.slice(-(rows - linesAfterBaselines)).map((id) => (
              <TerminalLine key={id} data={{ 'data-baseline': id }}>
                {`written ${baselinesDir}/${id}.png`}
              </TerminalLine>
            ))}
          </ScriptOutput>
          <ScriptOutput
            chapter="check"
            header={headers.check}
            counts={`${run.snapshots} passed · ${durationOf(run.seconds * 1000)}`}
            {...run}
          />
        </span>
      </span>
    </CodeBlock>
  )
}
