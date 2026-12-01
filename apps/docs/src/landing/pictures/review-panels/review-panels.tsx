import { cn } from '@visual-check/design-system/class-names'
import { PackageManagerCommand } from '@visual-check/design-system/code-block'
import { StatusBadge } from '@visual-check/design-system/status-badge'
import type { ReactNode } from 'react'
import type { StoryChange } from '@/landing/data/check-run'
import { buttonDiff, type ChangedLine } from '@/landing/pictures/button-diff/button-diff'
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
   * The file the change is in, such as `packages/design-system/src/button/button.tsx`.
   */
  file: string
}

/**
 * The visual-check panel's props: what changed in the two stories it shows, and the run's counts.
 * @public
 */
export interface VisualCheckPanelProps extends ReviewPanelProps {
  /**
   * The Button story, `components-button--default`, in the light theme.
   */
  button: StoryChange
  /**
   * The Button's Variants story, `components-button--variants`, in the light theme.
   */
  variants: StoryChange
  /**
   * The snapshots of the run that passed.
   */
  passed: number
  /**
   * The snapshots of the run that differ.
   */
  changed: number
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
 * The indent every line of the diff shares, which the panel leaves out so the code fits.
 */
const sharedIndent = '      '

/**
 * The reviewed diff's lines, after its file name: the changed line removed and added, between the lines around it.
 */
function diffLines({ number, before, after, context }: ChangedLine): DiffLineProps[] {
  const code = (text: string) => text.slice(sharedIndent.length)

  return [
    ...context.above.map(([at, text]) => ({ number: String(at), text: ` ${code(text)}` })),
    { number: String(number), text: `−${code(before)}`, change: 'bg-diff-removed text-diff-removed' },
    { number: String(number), text: `+${code(after)}`, change: 'bg-diff-added text-diff-added' },
    ...context.below.map(([at, text]) => ({ number: String(at), text: ` ${code(text)}` })),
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
export function CodeReviewPanel({ file, ...frame }: CodeReviewPanelProps) {
  return (
    <Panel {...frame} title="What code review shows" meta="+1 −1" footer="The reviewer approved this one-line change.">
      <p className="sr-only">One line changed in {file}.</p>
      <pre className={cn('overflow-x-auto py-3', styles.diff)}>
        <DiffLine number="" text={file} />
        {diffLines(buttonDiff).map((diffLine) => (
          <DiffLine key={`${diffLine.number} ${diffLine.text}`} {...diffLine} />
        ))}
      </pre>
    </Panel>
  )
}

const pixels = new Intl.NumberFormat('en-GB')

/**
 * The stories the panel shows, each with its visual diff from the run's report, cropped to the story's content: the
 * snapshot greyed out and every pixel that changed in magenta, as visual-check draws it.
 */
function changedStories({ button, variants }: Pick<VisualCheckPanelProps, 'button' | 'variants'>) {
  return [
    {
      id: 'components-button--default',
      status: `${pixels.format(button.changed)} pixels changed; ${pixels.format(button.allowed)} are allowed.`,
      diff: { src: '/landing/button-default.diff.png', width: 152, height: 74 },
    },
    {
      id: 'components-button--variants',
      status: `${pixels.format(variants.changed)} pixels changed; ${pixels.format(variants.allowed)} are allowed.`,
      diff: { src: '/landing/button-variants.diff.png', width: 561, height: 323 },
    },
  ]
}

/**
 * What visual-check shows, prototype F's right panel: two of the stories the same change moved, each its visual diff,
 * its id and what changed, then a line for the others, over the run's counts in visual-check's status badges. Its
 * header names the check script in the reader's package manager. The visual diffs are decorative; the ids and
 * sentences are real text.
 * @public
 */
export function VisualCheckPanel({ button, variants, passed, changed, ...frame }: VisualCheckPanelProps) {
  const stories = changedStories({ button, variants })

  return (
    <Panel
      {...frame}
      title="What visual-check shows"
      meta={<PackageManagerCommand action="check" />}
      footer={
        <>
          <StatusBadge status="passed" count={passed} />
          <StatusBadge status="changed" count={changed} />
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
              {/* biome-ignore lint/performance/noImgElement: a picture renders in the site's Storybook too, where next/image can't run, and each image is a small PNG at its own size. */}
              <img alt="" src={story.diff.src} width={story.diff.width} height={story.diff.height} />
            </div>
            <div>
              <span className="block wrap-anywhere type-code">{story.id}</span>
              <span className="mt-1 block text-muted type-small">{story.status}</span>
            </div>
          </li>
        ))}
        <li className="border-subtle border-t py-3 text-muted type-small">
          The Hover and Active stories changed too, and all four stories changed in the dark mode as well, so {changed}
          snapshots changed in all.
        </li>
      </ul>
    </Panel>
  )
}
