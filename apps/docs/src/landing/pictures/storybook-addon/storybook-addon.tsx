import { cn } from '@visual-check/design-system/class-names'
import { StatusBadge } from '@visual-check/design-system/status-badge'
import type { ReactNode } from 'react'
import {
  type AddonStatus,
  addonStatuses,
  type StorybookMode,
  storybookSteps,
} from '@/landing/scenes/storybook-addon/storybook-steps'
import styles from './storybook-addon.module.css'

/**
 * The design system's Storybook's sidebar, as it lists its stories: the Button and its stories, then the next
 * components. `current` marks the open story.
 */
const tree = [
  { name: 'Components', kind: styles.group },
  { name: 'Button', kind: styles.component },
  { name: 'Default', kind: cn(styles.story, styles.current) },
  { name: 'Variants', kind: styles.story },
  { name: 'Hover', kind: styles.story },
  { name: 'Active', kind: styles.story },
  { name: 'Links', kind: styles.story },
  { name: 'Small', kind: styles.story },
  { name: 'CodeBlock', kind: styles.component },
  { name: 'CommandBlock', kind: styles.component },
  { name: 'CopyButton', kind: styles.component },
]

/**
 * The baselines the update writes, beside the story's id.
 */
const baselines = '.visual-check/baselines/components-button--default'

/**
 * The story's images in the light theme, from the run's report, cropped to the button and the story's padding: the
 * baseline, the snapshot after the change, and the visual diff.
 */
const images: Record<'baseline' | 'snapshot' | 'diff', string> = {
  baseline: '/landing/button-default.baseline.png',
  snapshot: '/landing/button-default.snapshot.png',
  diff: '/landing/button-default.diff.png',
}

/**
 * One of the story's images, at its size, scaled with the frame.
 */
function Capture({
  src,
  className,
}: {
  /**
   * The image.
   */
  src: string
  /**
   * The layer's classes.
   */
  className: string | undefined
}) {
  // biome-ignore lint/performance/noImgElement: a picture renders in the site's Storybook too, where next/image can't run, and each image is a small PNG at its own size.
  return <img alt="" src={src} width={152} height={74} className={cn(styles.capture, className)} />
}

/**
 * A row of the addon's panel: the mode, its result as a status badge, and a note.
 */
interface PanelRow {
  /**
   * The mode, as the addon names it.
   */
  mode: StorybookMode
  /**
   * The mode's word: `Default` for the story without a mode.
   */
  name: string
  /**
   * The status badge.
   */
  badge: ReactNode
  /**
   * What the addon says under it.
   */
  note?: string
}

/**
 * The check's rows, one per mode, as the addon showed them for the change: both modes differ. The first starts
 * selected.
 */
const checkRows: PanelRow[] = [
  {
    mode: 'default',
    name: 'Default',
    badge: <StatusBadge status="changed">Visual diff</StatusBadge>,
    note: '1358 differ, 20 allowed',
  },
  {
    mode: 'dark',
    name: 'dark',
    badge: <StatusBadge status="changed">Visual diff</StatusBadge>,
    note: '1338 differ, 20 allowed',
  },
]

/**
 * A quiet badge's props.
 */
interface QuietBadgeProps {
  /**
   * The badge's state.
   */
  status: 'passed' | 'orphan'
  /**
   * Its word.
   */
  word: string
}

/**
 * A status badge that screen readers skip, beside a note that says the same.
 */
function QuietBadge({ status, word }: QuietBadgeProps) {
  return (
    <span aria-hidden="true">
      <StatusBadge status={status}>{word}</StatusBadge>
    </span>
  )
}

/**
 * The update's rows: both baselines that differed are written. Each note starts with the badge's word, so screen
 * readers skip the badge.
 */
const updateRows: PanelRow[] = [
  {
    mode: 'default',
    name: 'Default',
    badge: <QuietBadge status="passed" word="Written" />,
    note: `Written: differs: 1358 differ, 20 allowed · ${baselines}.png`,
  },
  {
    mode: 'dark',
    name: 'dark',
    badge: <QuietBadge status="passed" word="Written" />,
    note: `Written: differs: 1338 differ, 20 allowed · ${baselines}.dark.png`,
  },
]

/**
 * A status's words, and its tone if it has one.
 */
interface StatusWords {
  /**
   * What the line says.
   */
  words: string
  /**
   * Its colour: `text-change` once visual diffs are found, `text-info` once baselines are written.
   */
  tone?: string
}

/**
 * What the status line says for each status, in the addon's words.
 */
const statusWords: Record<AddonStatus, StatusWords> = {
  starting: { words: 'Starting…' },
  'capturing-default': { words: 'Capturing 1 of 2…' },
  'capturing-dark': { words: 'Capturing 2 of 2…' },
  diffs: { words: '2 visual diffs', tone: 'text-change' },
  'updating-default': { words: 'Updating 1 of 2…' },
  'updating-dark': { words: 'Updating 2 of 2…' },
  written: { words: '2 written', tone: 'text-info' },
}

/**
 * The addon's status line: every status the scene says, stacked in one place so the line keeps the size of the
 * longest, with the end state's current. The scene picks the one it says.
 */
function StatusLine() {
  return (
    <span data-status="" className={styles.status}>
      {addonStatuses.map((status) => {
        const { words, tone } = statusWords[status]

        return (
          <span
            key={status}
            data-variant={status}
            data-current={status === 'written' ? '' : undefined}
            className={cn(styles.variant, tone)}
          >
            {words}
          </span>
        )
      })}
    </span>
  )
}

/**
 * A panel row's props.
 */
interface RowProps {
  /**
   * The row.
   */
  row: PanelRow
  /**
   * Classes for the row, such as the selected row's.
   */
  className?: string | undefined
}

/**
 * One row of the addon's panel, with its mode in `data-mode`. The spaces keep its words apart in the text; the grid
 * lays them out.
 */
function Row({ row, className }: RowProps) {
  return (
    <li data-mode={row.mode} className={cn(styles.row, className)}>
      <span>{row.name}</span> {row.badge}
      {row.note === undefined ? null : (
        <>
          {' '}
          <span className={styles.note}>{row.note}</span>
        </>
      )}
    </li>
  )
}

/**
 * The image viewer: the toggle between the slider and the visual diff, the caption, the baseline and the snapshot
 * under a wipe that the scene moves (`--wipe` on `data-wipe`), the visual diff over them, and what changed.
 */
function Viewer() {
  return (
    <div className={styles.viewer}>
      <div className={styles.viewerHead}>
        <span className={styles.toggle}>
          <span className={styles.sliderOption}>Slider</span> <span className={styles.diffOption}>Visual diff</span>
        </span>{' '}
        <p className={styles.caption}>
          Left: <b className={styles.baselineWord}>baseline</b>
          {'  '}Right: <b className={styles.snapshotWord}>snapshot</b>
        </p>
      </div>
      <div data-wipe="" className={styles.viewerStage}>
        <div className={styles.frame}>
          <Capture src={images.baseline} className={styles.baselineCapture} />
          <Capture src={images.snapshot} className={styles.snapshotCapture} />
          <Capture src={images.diff} className={styles.diffCapture} />
          <span className={styles.handle} />
        </div>
      </div>
      <p className={styles.message}>1358 differ, 20 allowed</p>
    </div>
  )
}

/**
 * The Storybook demo's picture, prototype F's (f.html › .d-sbk): the design system's Storybook with the Button's
 * Default story open after the padding change, and the visual-check addon's panel under it, after a check found
 * visual diffs in both of its modes and an update wrote their baselines, in the addon's words for that run. The story
 * and the viewer show the run's own images. Storybook's chrome is a picture of someone else's UI; the panel's badges
 * are visual-check's own. Server-only markup
 * in its end state, for a `SceneStage`: the Storybook scene clears `data-shown` and the status, then presses Check,
 * adds the steps (scenes/storybook-addon/storybook-steps.ts) as the panel captures each mode, wipes between the
 * baseline and the snapshot, and presses Update. The check's rows and viewer and the update's rows are stacked in one
 * place, so the panel never resizes.
 * @public
 */
export function StorybookAddon() {
  return (
    <div
      data-ui=""
      data-storybook=""
      data-shown={storybookSteps.join(' ')}
      className={cn('overflow-hidden rounded-lg border border-subtle bg-raised text-primary', styles.storybook)}
    >
      <div aria-hidden="true" className={styles.sidebar}>
        <span className={styles.search}>Find components</span>
        <ul className={styles.tree}>
          {tree.map((item) => (
            <li key={item.name} className={item.kind}>
              {item.name}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.main}>
        <div className={styles.canvas}>
          {/* biome-ignore lint/performance/noImgElement: a picture renders in the site's Storybook too, where next/image can't run, and each image is a small PNG at its own size. */}
          <img alt="" src={images.snapshot} width={152} height={74} className={styles.canvasStory} />
        </div>
        <div className={styles.panel}>
          <div aria-hidden="true" className={styles.panelTabs}>
            <span>Controls</span> <span>Actions</span> <span className={styles.activeTab}>Visual check</span>
          </div>
          <div className={styles.bar}>
            <span aria-hidden="true" data-button="check" className={styles.button}>
              Check
            </span>{' '}
            <span aria-hidden="true" data-button="update" className={styles.button}>
              Update
            </span>{' '}
            <StatusLine />
          </div>
          <div className={styles.body}>
            <div className={styles.checkLayer}>
              <p className={styles.empty}>This story isn't checked yet.</p>
              <ul className={styles.rows}>
                {checkRows.map((row, index) => (
                  <Row key={row.mode} row={row} className={index === 0 ? styles.selected : undefined} />
                ))}
              </ul>
              <Viewer />
            </div>
            <div className={styles.updateLayer}>
              <ul className={styles.rows}>
                {updateRows.map((row) => (
                  <Row key={row.mode} row={row} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
