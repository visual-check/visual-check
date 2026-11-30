import { type ReactNode, useId } from 'react'
import { cn } from './class-names'
import { CopyButton } from './copy-button'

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
   * Adds the plates' `shadow-register`. Only on the landing page's hero block.
   */
  register?: boolean
  /**
   * The bar's title, which names the block: `terminal` or a file name. No bar without it.
   */
  title?: string
  /**
   * What the copy button copies, without the `$` prompts. The button sits in the bar, so it needs a `title`.
   */
  copyText?: string
  /**
   * The copy button's accessible name, "Copy the code" unless given. It starts with the visible "copy".
   */
  copyLabel?: string
  /**
   * The block's id, such as the hero command's, which the site header watches.
   */
  id?: string
  /**
   * Extra classes for the block, such as a width.
   */
  className?: string
}

/**
 * The system's code block (bundle.css › .vc-code): terminal commands or a file excerpt on `code-bg` in both
 * themes, with a bar for the title and the copy button. Long lines scroll inside it, never widening the grid or
 * flex row it sits in, and the scrolling area takes focus so a keyboard can scroll it.
 * @public
 */
export function CodeBlock({ children, register, title, id, className, ...copy }: CodeBlockProps) {
  const titleId = useId()

  return (
    <figure
      id={id}
      aria-labelledby={title === undefined ? undefined : titleId}
      className={cn(
        'overflow-hidden rounded-lg border border-code-bg bg-code text-code dark:border-subtle',
        register && 'shadow-register',
        className,
      )}
    >
      {title === undefined ? null : <CodeBar title={title} titleId={titleId} {...copy} />}
      {/* The block clips its corners, so the focus ring is drawn inside the scrolling area. */}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area must take focus, so a keyboard can scroll it. */}
      <pre tabIndex={0} className="overflow-x-auto p-4 type-code focus-visible:-outline-offset-2">
        {children}
      </pre>
    </figure>
  )
}

/**
 * The bar's props.
 */
interface CodeBarProps extends Pick<CodeBlockProps, 'copyText' | 'copyLabel'> {
  /**
   * The block's title.
   */
  title: string
  /**
   * The title's id, which names the figure. Only the title: the copy button stays out of the name.
   */
  titleId: string
}

/**
 * The bar over the code: the title and the copy button.
 */
function CodeBar({ title, titleId, copyText, copyLabel }: CodeBarProps) {
  return (
    <div className="flex items-center justify-between border-code border-b px-4 py-2 text-code-muted type-label">
      <span id={titleId}>{title}</span>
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
}: {
  /**
   * The code.
   */
  children: ReactNode
}) {
  return (
    <code className="rounded-sm border border-subtle bg-surface px-inline-code-pad-x py-inline-code-pad-y type-code-inline">
      {children}
    </code>
  )
}
