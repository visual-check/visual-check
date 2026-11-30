import type { Padding } from '@/landing/pictures/padding-css'

/**
 * One story the change moved: the pixels that changed in its snapshot, and how many its tolerance allows.
 */
interface StoryChange {
  /**
   * The pixels that changed.
   */
  changed: number
  /**
   * The pixels its tolerance allows to change.
   */
  allowed: number
}

/**
 * The one change the landing page's demos show, so they all tell the same story: the shared Button's padding, and the
 * two stories it moved. The hero's plates, their caption and the example output show it, and so do the problem
 * section's diff and its list of changed stories.
 * @public
 */
export const buttonChange: {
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
  modal: StoryChange & { mode: string; tolerance: number; scale: number }
} = {
  padding: { before: [10, 16], after: [8, 20] },
  button: { changed: 312, allowed: 20 },
  modal: { mode: 'mobile', changed: 1904, allowed: 80, tolerance: 20, scale: 2 },
}
