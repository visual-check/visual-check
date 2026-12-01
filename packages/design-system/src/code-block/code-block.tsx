import { type ReactNode, useId } from 'react'
import { buttonClasses } from '../button/button'
import { cn } from '../class-names/class-names'
import { CopyButton } from '../copy-button/copy-button'
import {
  type CommandAction,
  commandFor,
  commandsFor,
  type PackageManagerText,
  packageManagers,
} from '../package-manager/package-manager'

/**
 * A code block's props.
 * @public
 */
export interface CodeBlockProps {
  /**
   * The code: text, with `Prompt` and `Tone` spans for colour. Newlines are kept.
   */
  children: ReactNode
  /**
   * Adds the plates' `shadow-register`. Only on the one block a page leads with, such as a hero's install command.
   */
  register?: boolean
  /**
   * The bar's title, which names the block: `terminal`, a file name, or a command such as a `PackageManagerCommand`
   * over its output. No bar without it.
   */
  title?: ReactNode
  /**
   * Words at the right of the bar, such as "Example output", for a block without a copy button.
   */
  note?: string
  /**
   * What the copy button copies, without the `$` prompts: one text, or one per package manager, of which it copies
   * the reader's. The button sits in the bar, so it needs a `title`.
   */
  copyText?: PackageManagerText
  /**
   * The copy button's accessible name, "Copy the code" unless given. It starts with the visible "copy".
   */
  copyLabel?: string
  /**
   * The code's type style: `code` unless given, `command` for an install command a hero leads with and
   * `command-lg` for one that closes a page, which sits `space-3` from the block's top and bottom.
   */
  typeStyle?: keyof typeof typeStyles
  /**
   * The block's id, such as that of a command a header watches to know when it has scrolled out of view.
   */
  id?: string
  /**
   * Extra classes for the block, such as a width.
   */
  className?: string
}

/**
 * The scrolling area: `space-3` in from the block's sides with `space-1` of padding, so the code starts `space-4` in,
 * a long line stops short of the edge, and the focus ring, drawn inside it as the block clips its corners, clears the
 * code.
 */
const scrollingArea = 'mx-3 overflow-x-auto px-1 py-4 focus-visible:-outline-offset-2'

const typeStyles = {
  code: 'type-code',
  command: 'type-command',
  'command-lg': 'type-command-lg py-3',
} as const

/**
 * The system's code block (bundle.css › .vc-code): terminal commands or a file excerpt on `code-bg` in both
 * themes, with a bar for the title and the copy button. Long lines scroll inside it, never widening the grid or
 * flex row it sits in, and the scrolling area takes focus so a keyboard can scroll it. A long line stops short of the
 * block's edge instead of running into it. It carries `data-ui`, the
 * taste-skill's mark for a product fragment, whose dense type is the product's own.
 * @public
 */
export function CodeBlock({ children, register, title, typeStyle = 'code', id, className, ...bar }: CodeBlockProps) {
  const titleId = useId()

  return (
    <figure
      id={id}
      data-ui=""
      aria-labelledby={title === undefined ? undefined : titleId}
      className={cn(
        'overflow-hidden rounded-lg border border-code-bg bg-code text-code dark:border-subtle',
        register && 'shadow-register',
        className,
      )}
    >
      {title === undefined ? null : <CodeBar title={title} titleId={titleId} {...bar} />}
      {/* The block clips its corners, so the focus ring is drawn inside the scrolling area. */}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area must take focus, so a keyboard can scroll it. */}
      <pre tabIndex={0} className={cn(scrollingArea, typeStyles[typeStyle])}>
        {children}
      </pre>
    </figure>
  )
}

/**
 * The bar's props.
 */
interface CodeBarProps extends Pick<CodeBlockProps, 'note' | 'copyText' | 'copyLabel'> {
  /**
   * The block's title.
   */
  title: ReactNode
  /**
   * The title's id, which names the figure. Only the title: the copy button stays out of the name.
   */
  titleId: string
}

/**
 * The bar over the code: the title, then the note and the copy button. They sit on the baseline of the title's first
 * line, so they stay beside it when the title wraps on a phone. On one line that is where centring puts them too.
 */
function CodeBar({ title, titleId, note, copyText, copyLabel }: CodeBarProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-code border-b px-4 py-2 text-code-muted type-label">
      <span id={titleId}>{title}</span>
      {note === undefined ? null : <span>{note}</span>}
      {copyText === undefined ? null : <CopyButton text={copyText} label={copyLabel ?? 'Copy the code'} />}
    </div>
  )
}

/**
 * The shell prompt, `$ `, in `code-cyan`. Not selected with the command, and not read out.
 * @public
 */
export function Prompt() {
  return (
    <span aria-hidden="true" className="select-none text-code-cyan">
      {'$ '}
    </span>
  )
}

const tones = {
  comment: 'text-code-muted',
  string: 'text-code-cyan',
  keyword: 'text-code-magenta',
} as const

/**
 * Colours part of the code: `comment` for comments and CLI output lines, `string` for strings, `keyword` for
 * keywords and the CLI's changed count.
 * @public
 */
export function Tone({
  tone,
  children,
}: {
  /**
   * `comment`, `string` or `keyword`.
   */
  tone: keyof typeof tones
  /**
   * The code in that tone.
   */
  children: ReactNode
}) {
  return <span className={tones[tone]}>{children}</span>
}

/**
 * Code inside a sentence (bundle.css › .vc-inline-code), a little smaller than the text around it.
 * @public
 */
export function InlineCode({
  children,
  className,
}: {
  /**
   * The code.
   */
  children: ReactNode
  /**
   * Extra classes, such as `bg-raised` in a section on the `surface` ground, so the code stands out from it.
   */
  className?: string
}) {
  return (
    <code
      className={cn(
        'rounded-sm border border-subtle bg-surface px-inline-code-pad-x py-inline-code-pad-y type-code-inline',
        className,
      )}
    >
      {children}
    </code>
  )
}

/**
 * A command in every package manager's form, for inside a code block, inline code or a sentence. Each form is a span
 * with `data-pm-variant`, and design-system.css shows only the one `<html data-pm>` names: npm, unless the reader chose
 * another in a `PackageManagerTabs`. A scene types into these spans with `type(target, commandsFor(action))`.
 * @public
 */
export function PackageManagerCommand({
  action,
  prompt,
}: {
  /**
   * The command: `init`, `check` or `update`.
   */
  action: CommandAction
  /**
   * Puts the shell prompt before it, as in a terminal.
   */
  prompt?: boolean
}) {
  return packageManagers.map((packageManager) => (
    <span key={packageManager} data-pm-variant={packageManager}>
      {prompt ? <Prompt /> : null}
      {commandFor(packageManager, action)}
    </span>
  ))
}

/**
 * A command block's props.
 * @public
 */
export interface CommandBlockProps extends Pick<CodeBlockProps, 'register' | 'typeStyle' | 'id' | 'className'> {
  /**
   * The command: `init`, `check` or `update`.
   */
  action: CommandAction
  /**
   * The bar's title, such as "terminal". Without it the block has no bar, and so no copy button: put a
   * `CommandCopyButton` beside it, as a closing call to action does.
   */
  title?: string
  /**
   * The copy button's accessible name, "Copy the command" unless given. It starts with the visible "copy".
   */
  copyLabel?: string
}

/**
 * A code block with one command in the reader's package manager's form (`PackageManagerCommand`), whose copy button
 * copies the form that shows, without the prompt. Every form is in the HTML, so the block never changes size or
 * flashes when the head script or the tabs pick one.
 * @public
 */
export function CommandBlock({ action, title, copyLabel, ...block }: CommandBlockProps) {
  const command = <PackageManagerCommand prompt action={action} />

  if (title === undefined) {
    return <CodeBlock {...block}>{command}</CodeBlock>
  }

  return (
    <CodeBlock title={title} copyText={commandsFor(action)} copyLabel={copyLabel ?? 'Copy the command'} {...block}>
      {command}
    </CodeBlock>
  )
}

/**
 * A large primary button that copies a command in the reader's package manager's form, without the prompt, for beside
 * a `CommandBlock` without a bar, as in a closing call to action. It shows "Copy the command", then "Copied", and
 * keeps its width.
 * @public
 */
export function CommandCopyButton({
  action,
}: {
  /**
   * The command: `init`, `check` or `update`.
   */
  action: CommandAction
}) {
  return (
    <CopyButton
      text={commandsFor(action)}
      label="Copy the command"
      look={buttonClasses({ variant: 'primary', size: 'lg' })}
    />
  )
}
