import { cn } from '@visual-check/design-system/class-names'
import { PackageManagerCommand } from '@visual-check/design-system/code-block'
import { StatusBadge } from '@visual-check/design-system/status-badge'
import type { ReactNode } from 'react'
import type { Padding } from '@/landing/data/button-change'
import type { ModalChange, StoryChange } from '@/landing/data/check-run'
import { paddingCss } from '@/landing/pictures/padding-css/padding-css'
import styles from './review-panels.module.css'

/**
 * A picture's own props.
 * @public
 */
export interface ReviewPanelProps {
  /**
   * Extra classes, such as its share of a row.
   */
  className?: string
}

/**
 * The code review panel's props.
 * @public
 */
export interface CodeReviewPanelProps extends ReviewPanelProps {
  /**
   * The stylesheet the change is in, such as `src/button/Button.css`.
   */
  file: string
  /**
   * The Button's padding before and after the change, which the diff shows.
   */
  padding: { before: Padding; after: Padding }
}

/**
 * The visual-check panel's props: what changed in each story the change moved, and the snapshots that passed.
 * @public
 */
export interface VisualCheckPanelProps extends ReviewPanelProps {
  /**
   * The Button story.
   */
  button: StoryChange
  /**
   * The modal story, in one mode and at that mode's scale.
   */
  modal: ModalChange
  /**
   * The snapshots of the run that passed.
   */
  passed: number
}

/**
 * A panel's props.
 */
interface PanelProps extends ReviewPanelProps {
  /**
   * What the panel shows, as its heading.
   */
  title: string
  /**
   * A short mono note at the header's right, such as the diff's line counts or the command that checked the stories.
   */
  meta: ReactNode
  /**
   * The footer's line: a caption or status badges.
   */
  footer: ReactNode
  /**
   * The content between the header and the footer.
   */
  children: ReactNode
}

/**
 * A panel's frame, prototype F's `.d-frame`: a card with a header that names what it shows, the content, and a footer
 * that sums it up. In a grid it spans three rows and shares them, so panels side by side line up their headers,
 * contents and footers.
 */
function Panel({ title, meta, footer, children, className }: PanelProps) {
  return (
    <div
      data-ui=""
      className={cn(
        'row-span-3 grid overflow-hidden rounded-lg border border-subtle bg-raised text-primary',
        styles.panel,
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-3 border-subtle border-b px-4 py-3">
        <h3 className="type-ui">{title}</h3>
        <span className="text-muted type-label">{meta}</span>
      </div>
      <div>{children}</div>
      <div className="flex flex-wrap items-center gap-2 border-subtle border-t px-4 py-3 text-muted type-small">
        {footer}
      </div>
    </div>
  )
}

/**
 * One line of the diff.
 */
interface DiffLineProps {
  /**
   * Its number in the file, or nothing on the file's name.
   */
  number: string
  /**
   * The sign column, then the code.
   */
  text: string
  /**
   * The colours of an added or a removed line.
   */
  change?: string
}

/**
 * The reviewed diff's lines, after its file name. The one change is the Button's padding.
 */
function diffLines({ before, after }: CodeReviewPanelProps['padding']): DiffLineProps[] {
  return [
    { number: '12', text: ' .button {' },
    { number: '13', text: `−  padding: ${paddingCss(before)};`, change: 'bg-diff-removed text-diff-removed' },
    { number: '13', text: `+  padding: ${paddingCss(after)};`, change: 'bg-diff-added text-diff-added' },
    { number: '14', text: '   border-radius: 6px;' },
    { number: '15', text: ' }' },
  ]
}

/**
 * One line of the diff: its number in the gutter, hidden from screen readers, then its text.
 */
function DiffLine({ number, text, change }: DiffLineProps) {
  return (
    <span className={cn('block whitespace-pre px-4', change)}>
      <span aria-hidden="true" className={cn('select-none text-muted', styles.lineNumber)}>
        {number}
      </span>
      {text}
    </span>
  )
}

/**
 * What code review shows, prototype F's left panel: the one-line diff a reviewer approved. Each changed line keeps its
 * sign and number, in visual-check's diff colours for a page ground. The code is real text, after a sentence for
 * screen readers that says what changed.
 * @public
 */
export function CodeReviewPanel({ file, padding, ...frame }: CodeReviewPanelProps) {
  return (
    <Panel {...frame} title="What code review shows" meta="+1 −1" footer="The reviewer approved this one-line change.">
      <p className="sr-only">One line changed in {file}.</p>
      <pre className={cn('overflow-x-auto py-3', styles.diff)}>
        <DiffLine number="" text={file} />
        {diffLines(padding).map((line) => (
          <DiffLine key={`${line.number} ${line.text}`} {...line} />
        ))}
      </pre>
    </Panel>
  )
}

/**
 * The Button story's content: its button, the one the hero's plates print.
 */
function PublishButton() {
  return <span className={cn(styles.part, styles.button)}>Publish</span>
}

/**
 * The modal story's dialog, as it opens on a phone.
 */
function RemoveCardDialog() {
  return (
    <span className={cn(styles.part, styles.dialog)}>
      <span className={styles.dialogTitle}>Remove this card?</span>
      The card ending 0042 will be removed.
      <span className={styles.dialogActions}>
        <span className={styles.dialogAction}>Cancel</span>
        <span className={styles.dialogAction}>Remove</span>
      </span>
    </span>
  )
}

const pixels = new Intl.NumberFormat('en-GB')

/**
 * The stories the change moved: each snapshot's content, the marks visual-check draws over what changed, and a
 * sentence that says what changed, in the `changed` badge's word.
 */
function changedStories({ button, modal }: Pick<VisualCheckPanelProps, 'button' | 'modal'>) {
  return [
    {
      id: 'components-button--default',
      status: `${pixels.format(button.changed)} pixels changed; ${pixels.format(button.allowed)} are allowed.`,
      content: <PublishButton />,
      marks: <PublishButton />,
    },
    {
      id: 'components-modal--default',
      status: `In the ${modal.mode} mode, ${pixels.format(modal.changed)} pixels changed; ${pixels.format(modal.allowed)} are allowed at its ${modal.scale}× scale.`,
      content: (
        <>
          <span className={cn(styles.part, styles.phone)} />
          <RemoveCardDialog />
        </>
      ),
      marks: <RemoveCardDialog />,
    },
  ]
}

/**
 * What visual-check shows, prototype F's right panel: the stories the same change moved, each a snapshot with the
 * change marked, its id and what changed, over the run's counts in visual-check's status badges. Its header names the
 * check script in the reader's package manager. The snapshots are decorative; the ids and sentences are real text.
 * @public
 */
export function VisualCheckPanel({ button, modal, passed, ...frame }: VisualCheckPanelProps) {
  const stories = changedStories({ button, modal })

  return (
    <Panel
      {...frame}
      title="What visual-check shows"
      meta={<PackageManagerCommand action="check" />}
      footer={
        <>
          <StatusBadge status="passed" count={passed} />
          <StatusBadge status="changed" count={stories.length} />
        </>
      }
    >
      <ul className="grid gap-1 px-4 py-2">
        {stories.map((story) => (
          <li
            key={story.id}
            className={cn('grid items-center gap-3 border-subtle py-2 not-first:border-t md:gap-4', styles.story)}
          >
            <div aria-hidden="true" className={styles.snapshot}>
              <div className={styles.content}>{story.content}</div>
              <div className={styles.marks}>{story.marks}</div>
            </div>
            <div>
              <span className="block wrap-anywhere type-code">{story.id}</span>
              <span className="mt-1 block text-muted type-small">{story.status}</span>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
