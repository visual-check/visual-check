import type { ReactNode } from 'react'
import { cn } from '../class-names/class-names'

// The glossary's states, each with its glyph, its word and its tone (bundle.css › .vc-badge--*).
const statuses = {
  passed: { glyph: '✓', word: 'passed', tone: 'bg-info text-info' },
  changed: { glyph: '≠', word: 'changed', tone: 'bg-change text-change' },
  missing: { glyph: '+', word: 'missing baseline', tone: 'bg-caution text-caution' },
  flaky: { glyph: '~', word: 'flaky', tone: 'bg-caution text-caution' },
  failed: { glyph: '✕', word: 'failed', tone: 'bg-danger text-danger' },
  orphan: { glyph: '−', word: 'orphan', tone: 'bg-neutral text-neutral' },
} as const

/**
 * A snapshot's state, in the glossary's words.
 * @public
 */
export type Status = keyof typeof statuses

/**
 * A status badge's props.
 * @public
 */
export interface StatusBadgeProps {
  /**
   * The state: its glyph, tone and default word.
   */
  status: Status
  /**
   * How many snapshots are in this state, for a run summary: "412 passed".
   */
  count?: number
  /**
   * Replaces the state's word, such as "orphans" after a count.
   */
  children?: ReactNode
  /**
   * Extra classes, such as a margin.
   */
  className?: string
}

/**
 * A pill naming the state of one snapshot, or counting snapshots in it: a glyph, an optional count and the
 * word, never colour alone. The glyph is hidden from screen readers; the count and word are read.
 * @public
 */
export function StatusBadge({ status, count, children, className }: StatusBadgeProps) {
  const { glyph, word, tone } = statuses[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-badge whitespace-nowrap rounded-pill py-badge-pad-y pr-badge-pad-right pl-2 type-label',
        tone,
        className,
      )}
    >
      <span aria-hidden="true" className="w-badge-glyph text-center font-bold">
        {glyph}
      </span>
      {/* A flex container drops these spaces from the layout, but the text reads "≠ 3 changed", not "≠3changed". */}{' '}
      {count === undefined ? null : <span className="font-bold tabular-nums">{count}</span>}
      {count === undefined ? null : ' '}
      {children ?? word}
    </span>
  )
}

/**
 * A run summary: status badges in a wrapping row, in the order the CLI prints them.
 * @public
 */
export function BadgeRow({
  children,
  className,
}: {
  /**
   * The status badges.
   */
  children: ReactNode
  /**
   * Extra classes, such as a margin.
   */
  className?: string
}) {
  return <div className={cn('flex flex-wrap gap-2', className)}>{children}</div>
}
