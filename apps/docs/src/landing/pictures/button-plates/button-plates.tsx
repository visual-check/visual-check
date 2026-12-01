import { cn } from '@visual-check/design-system/class-names'
import { StatusBadge } from '@visual-check/design-system/status-badge'
import type { Padding } from '@/landing/data/button-change'
import { paddingCss } from '@/landing/pictures/padding-css/padding-css'
import { heroSteps } from '@/landing/scenes/button-plates/hero-steps'
import styles from './button-plates.module.css'

// The plates in print order: each later one lies on top.
const plates = [
  { name: 'baseline', className: styles.baseline },
  { name: 'snapshot', className: styles.snapshot },
  { name: 'ink', className: styles.ink },
] as const

/**
 * What changed in the story: the pixels that changed between the plates, and how many its tolerance allows.
 * @public
 */
export interface ButtonPlatesProps {
  /**
   * The pixels that changed, which the counter counts up to.
   */
  changed: number
  /**
   * The pixels the tolerance allows to change.
   */
  allowed: number
}

/**
 * The id of the snapshot label's clip path, which the ink plate cuts the labels' overlap with. The plates show once on
 * a page.
 */
const snapshotLabelClip = 'button-plates-snapshot-label'

/**
 * The button's label, "Get started" as the story renders it, centred on the baseline's button in the drawing's units.
 * `moved` marks the snapshot's, which the change carries 4px right and 1px up, as in the real snapshot. It is SVG
 * text, part of the drawing, which the taste-skill inspector doesn't take for page text that something covers.
 */
function PlateLabel({
  moved = false,
  tone = 'paper',
}: {
  /**
   * Whether it is the snapshot's label.
   */
  moved?: boolean
  /**
   * What shows through it: the paper, or the other plate's colour where only that plate printed.
   */
  tone?: 'paper' | 'cyan' | 'magenta'
}) {
  return (
    <text x="188.5" y="150" className={cn(styles.label, styles[tone], moved && styles.moved)}>
      Get started
    </text>
  )
}

/**
 * A plate's registration mark, a circle and cross 30 units wide, centred on a point of the drawing.
 */
function PlateMark({
  x,
  y,
}: {
  /**
   * The centre's x, in the drawing's units.
   */
  x: number
  /**
   * The centre's y, in the drawing's units.
   */
  y: number
}) {
  return (
    <>
      <circle cx={x} cy={y} r="8" />
      <path d={`M${x} ${y - 15}v30M${x - 15} ${y}h30`} />
    </>
  )
}

/**
 * A plate's ink over its button: its label, and two registration marks at opposite corners, in the plate's colour.
 * The baseline and the snapshot leave their own label paper. The ink plate prints where both print, so where only one
 * label is, the other plate's colour shows: magenta in the baseline's, cyan in the snapshot's, and paper where both
 * labels lie, cut with the snapshot label's clip path.
 */
function PlateInk({
  plate,
}: {
  /**
   * The plate.
   */
  plate: 'baseline' | 'snapshot' | 'ink'
}) {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true" className={styles.drawing}>
      {plate === 'ink' ? (
        <>
          <defs>
            <clipPath id={snapshotLabelClip}>
              <PlateLabel moved />
            </clipPath>
          </defs>
          <PlateLabel tone="magenta" />
          <PlateLabel moved tone="cyan" />
          <g clipPath={`url(#${snapshotLabelClip})`}>
            <PlateLabel />
          </g>
        </>
      ) : (
        <PlateLabel moved={plate === 'snapshot'} />
      )}
      <g className={styles.marks}>
        <PlateMark x={26} y={272} />
        <PlateMark x={374} y={28} />
      </g>
    </svg>
  )
}

/**
 * The hero's picture, from prototype F: the design system's Button story, its baseline printed as a cyan plate and its
 * snapshot as a magenta plate over it, ink where both print. The plates are the real captures' shapes, 3× (see the
 * stylesheet): both buttons start at the story's top left, and the snapshot's is 8px wider and 2px shorter, so magenta
 * shows at the right of the ink and cyan under it, and its label sits 4px right and 1px up. A ring marks the change,
 * and a note counts the pixels that changed beside visual-check's `changed` badge. Server-only markup in its end state, for a `SceneStage`: the hero scene clears
 * `data-shown` to start, then names each step it has shown there, and counts `data-count` up from 0. The plates are
 * decorative; the note is real text.
 * @public
 */
export function ButtonPlates({ changed, allowed }: ButtonPlatesProps) {
  return (
    <div data-ui="" className={styles.art}>
      <div data-plates="" data-shown={heroSteps.join(' ')} className={styles.plates}>
        <div aria-hidden="true" className={styles.press}>
          {plates.map((plate) => (
            <div key={plate.name} className={cn(styles.plate, plate.className)}>
              <div className={styles.button} />
              <PlateInk plate={plate.name} />
            </div>
          ))}
          <svg viewBox="0 0 400 300" aria-hidden="true" className={styles.drawing}>
            <path
              d="M306 176a52 64 0 1 0 104 0a52 64 0 1 0-104 0"
              pathLength={100}
              transform="rotate(-8 358 176)"
              className={styles.ring}
            />
            <path d="M411 150H426" pathLength={100} className={styles.leader} />
          </svg>
        </div>
        {/* The spaces keep the words apart in the text; the grid doesn't lay them out. */}
        <p className={styles.note}>
          <span data-count={changed} className={styles.count}>
            {changed}
          </span>{' '}
          <span className={styles.changed}>pixels changed</span>{' '}
          <span className={styles.allowed}>{allowed} allowed</span>{' '}
          <span className={styles.badge}>
            <StatusBadge status="changed" />
          </span>
        </p>
      </div>
    </div>
  )
}

/**
 * The ink plate's registration mark, on its own.
 */
function InkMark() {
  return (
    <svg viewBox="-15 -15 30 30" aria-hidden="true" className={cn(styles.ink, styles.registerMark)}>
      <g className={styles.marks}>
        <PlateMark x={0} y={0} />
      </g>
    </svg>
  )
}

/**
 * The same Button story printed in register, prototype F's features figure: every plate prints the baseline's button
 * in the same place, so only the ink shows, between a registration mark at each side. Only the ink plate is drawn:
 * the others would tint its anti-aliased edges. It reuses the hero's button, label and marks, drawn smaller.
 * Decorative but for its accessible name.
 * @public
 */
export function ButtonPlatesInRegister() {
  return (
    <div
      data-ui=""
      role="img"
      aria-label="The Button story's snapshots from all three computers match its baseline."
      className={styles.register}
    >
      <InkMark />
      <svg viewBox="22 87 333 126" aria-hidden="true" className={cn(styles.ink, styles.registerButton)}>
        <rect x="22" y="87" width="333" height="126" rx="18" />
        <PlateLabel />
      </svg>
      <InkMark />
    </div>
  )
}

/**
 * The caption's props: what changed in the story, and the change to the button's padding that caused it.
 * @public
 */
export interface ButtonPlatesCaptionProps extends ButtonPlatesProps {
  /**
   * The button's padding before and after the change.
   */
  padding: { before: Padding; after: Padding }
}

/**
 * The picture's caption: what changed in the story and why it counts. It quotes the story's CSS, which only a picture
 * writes out.
 * @public
 */
export function ButtonPlatesCaption({ changed, allowed, padding }: ButtonPlatesCaptionProps) {
  return (
    <>
      The button’s padding changed from {paddingCss(padding.before)} to {paddingCss(padding.after)}, so {changed} pixels
      changed, more than the {allowed} the tolerance allows.
    </>
  )
}
