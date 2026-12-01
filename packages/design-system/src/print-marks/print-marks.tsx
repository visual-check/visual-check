import type { ReactNode } from 'react'
import { cn } from '../class-names/class-names'

// A crop mark (bundle.css › .vc-crop): a point at a corner of the trim, with an arm along each edge's line that starts
// `crop-gap` past the corner and points away from the trim. The arms are hairlines in the mark's `text-muted`.
const crop =
  'absolute text-muted before:absolute before:top-0 before:w-crop-mark-sm before:border-t md:before:w-crop-mark after:absolute after:left-0 after:h-crop-mark-sm after:border-l md:after:h-crop-mark'

// Top left, top right, bottom left, bottom right: where each mark sits and which way its arms point.
const corners = [
  'top-0 left-0 before:right-crop-gap-sm after:bottom-crop-gap-sm md:before:right-crop-gap md:after:bottom-crop-gap',
  'top-0 right-0 before:left-crop-gap-sm after:bottom-crop-gap-sm md:before:left-crop-gap md:after:bottom-crop-gap',
  'bottom-0 left-0 before:right-crop-gap-sm after:top-crop-gap-sm md:before:right-crop-gap md:after:top-crop-gap',
  'bottom-0 right-0 before:left-crop-gap-sm after:top-crop-gap-sm md:before:left-crop-gap md:after:top-crop-gap',
]

/**
 * Crop marks (bundle.css › .vc-crop): four corner marks just outside the trim of a landing section's content. Put it
 * inside a `relative` box as wide as the content, not the full bleed: it marks that box's corners. Each mark is a point
 * at its corner, its arms drawn around it, and nothing covers the content, so no audit or pointer finds a mark over
 * the text. Decorative.
 * @public
 */
export function CropMarks() {
  return corners.map((corner) => (
    <span key={corner} aria-hidden="true" className={cn('pointer-events-none', crop, corner)} />
  ))
}

/**
 * A print mark's props.
 * @public
 */
export interface PrintMarkProps {
  /**
   * Extra classes, such as its place in a grid.
   */
  className?: string
}

/**
 * The registration mark (bundle.css › .vc-reg): a `size-reg-mark` circle and cross in a hairline of `text-muted`. It
 * sits in the hero's top row and beside "OK to print" in the last call. Decorative.
 * @public
 */
export function RegistrationMark({ className }: PrintMarkProps) {
  return (
    <svg
      viewBox="0 0 22 22"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      className={cn('size-reg-mark flex-none text-muted', className)}
    >
      <circle cx="11" cy="11" r="5.5" />
      <path d="M11 0v22M0 11h22" />
    </svg>
  )
}

/**
 * The colour bar (bundle.css › .vc-colour-bar): the plates and the paper as `size-colour-patch` patches, cyan,
 * magenta, ink and paper. It sits at the right of the hero's top row and in the last call. Decorative.
 * @public
 */
export function ColourBar({ className }: PrintMarkProps) {
  return (
    <span aria-hidden="true" className={cn('inline-flex flex-none', className)}>
      <span className="block size-colour-patch bg-brand-cyan" />
      <span className="block size-colour-patch bg-brand-magenta" />
      <span className="block size-colour-patch bg-text-primary" />
      <span className="block size-colour-patch border border-strong bg-raised" />
    </span>
  )
}

/**
 * A margin note's props.
 * @public
 */
export interface MarginNoteProps {
  /**
   * The number, such as `10.8s`.
   */
  figure: ReactNode
  /**
   * What was measured, where and how: the sentence that gives the number its meaning.
   */
  children: ReactNode
  /**
   * Extra classes, such as a margin.
   */
  className?: string
}

/**
 * A margin note (bundle.css › .vc-note), like a proofreader's note in the margin: a number in `figure` over a `small`
 * caption, with a leader line before them. For the landing page's proof numbers. The text is real text; the leader is
 * decorative.
 * @public
 */
export function MarginNote({ figure, children, className }: MarginNoteProps) {
  return (
    <p
      className={cn(
        'relative grid gap-1 pl-note-indent text-muted type-small before:absolute before:top-note-leader-top before:left-0 before:w-note-leader before:border-t',
        className,
      )}
    >
      {/* The space keeps the number and the caption apart in the text; the grid doesn't lay it out. */}
      <strong className="text-primary type-figure">{figure}</strong> <span>{children}</span>
    </p>
  )
}
