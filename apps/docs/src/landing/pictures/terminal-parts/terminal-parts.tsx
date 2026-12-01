import { cn } from '@visual-check/design-system/class-names'
import type { ReactNode } from 'react'

/**
 * A terminal line's props.
 * @public
 */
export interface TerminalLineProps {
  /**
   * The line's text, in the code tones.
   */
  children: ReactNode
  /**
   * Extra classes, such as a look the line's `data-*` state changes.
   */
  className?: string | undefined
  /**
   * Data attributes the scene finds or changes the line by, such as `data-failure`.
   */
  data?: Readonly<Record<`data-${string}`, string>> | undefined
}

/**
 * One line of a terminal picture's output (`data-line`), which its scene prints in turn. A line holds text, so a blank
 * one holds a space and keeps its height.
 * @public
 */
export function TerminalLine({ children, className, data }: TerminalLineProps) {
  return (
    <span data-line="" className={cn('block', className)} {...data}>
      {children}
    </span>
  )
}

/**
 * The totals of the run a live reporter's spinner counts.
 * @public
 */
export interface SpinnerRun {
  /**
   * The snapshots it takes.
   */
  snapshots: number
  /**
   * Its workers.
   */
  workers: number
  /**
   * How long it takes, in seconds.
   */
  seconds: number
}

/**
 * The data attributes of a terminal picture's spinner line: `data-spinner`, and the run's totals, which the scenes'
 * `spin` counts up to.
 * @public
 */
export function spinnerAttributes({ snapshots, workers, seconds }: SpinnerRun) {
  return {
    'data-spinner': '',
    'data-snapshots': String(snapshots),
    'data-workers': String(workers),
    'data-seconds': String(seconds),
  }
}
