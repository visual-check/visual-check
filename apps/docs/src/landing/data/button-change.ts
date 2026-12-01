import type { ModalChange, StoryChange } from './check-run'

/**
 * A padding in pixels: vertical, then horizontal. Only the pictures write it out as CSS: no length renders as text
 * anywhere else on the site.
 * @public
 */
export type Padding = readonly [vertical: number, horizontal: number]

/**
 * The one change the landing page's demos show, so they all tell the same story: the shared Button's padding, and the
 * two stories it moved. The hero's plates, their caption and the example output show it, and so do the problem
 * section's diff and its list of changed stories, and the coding agent's edit and report.
 * @public
 */
export const buttonChange: {
  /**
   * The stylesheet the change is in.
   */
  file: string
  /**
   * The Button's padding before and after the change.
   */
  padding: { before: Padding; after: Padding }
  /**
   * The Button story, `components-button--default`.
   */
  button: StoryChange
  /**
   * The modal story, `components-modal--default`, in the mobile mode. Its snapshot is taken at scale 2, so the
   * tolerance of 20 pixels allows 80: visual-check multiplies it by the scale squared.
   */
  modal: ModalChange
} = {
  file: 'src/button/Button.css',
  padding: { before: [10, 16], after: [8, 20] },
  button: { changed: 312, allowed: 20 },
  modal: { mode: 'mobile', changed: 1904, allowed: 80, tolerance: 20, scale: 2 },
}
