import type { StoryChange } from './check-run'

/**
 * A padding in pixels: vertical, then horizontal. Only the pictures write it out as CSS: no length renders as text
 * anywhere else on the site.
 * @public
 */
export type Padding = readonly [vertical: number, horizontal: number]

/**
 * The one change the landing page's demos show, so they all tell the same story: the design system's default Button
 * given a padding of 8 by 20 pixels instead of 10 by 16, in one line of `button.tsx` (`buttonDiff` in the pictures).
 * It was made for real on 2026-12-01, checked against the design system's baselines, then reverted (how: the header
 * of example-run.ts). The hero's plates, their caption and the example output show it, and so do the problem
 * section's diff and its list of changed stories, and the coding agent's edit and report.
 * @public
 */
export const buttonChange: {
  /**
   * The file the change is in.
   */
  file: string
  /**
   * The default Button's padding before and after the change.
   */
  padding: { before: Padding; after: Padding }
  /**
   * The Button story, `components-button--default`, in the light theme.
   */
  button: StoryChange
  /**
   * The Button's Variants story, `components-button--variants`, in the light theme: every look in every size.
   */
  variants: StoryChange
} = {
  file: 'packages/design-system/src/button/button.tsx',
  padding: { before: [10, 16], after: [8, 20] },
  button: { changed: 1358, allowed: 20 },
  variants: { changed: 12451, allowed: 20 },
}
