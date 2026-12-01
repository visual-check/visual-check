/**
 * The first-run scene's chapters, in order: one per command, as the "How it works" steps name them. The picture marks
 * each chapter's lines with `data-chapter`, the scene plays them in this order, and the section's step buttons and
 * scene controls jump to them by their place here.
 * @public
 */
export const firstRunChapters = ['init', 'update', 'check'] as const

/**
 * One of the first-run scene's chapters.
 * @public
 */
export type FirstRunChapter = (typeof firstRunChapters)[number]

/**
 * The states of one of init's setup steps, in the order a step goes through them. The picture renders each step at
 * rest `done`; the scene sets `data-state` on its line, which the picture's CSS colours, and changes its glyph and time.
 * @public
 */
export const setupStepStates = ['pending', 'running', 'done'] as const

/**
 * One of the states of init's setup steps.
 * @public
 */
export type SetupStepState = (typeof setupStepStates)[number]

/**
 * Each setup state's glyph, as init draws it, with the spinner's first frame for a running step.
 * @public
 */
export const setupStepGlyphs: Record<SetupStepState, string> = { pending: '○', running: '⠋', done: '✓' }

/**
 * A setup step's duration as init words it (`packages/cli/src/terminal-ui/step-list.tsx`): tenths of a second under 10
 * seconds, such as `5.4s`, whole seconds from there, such as `12s`.
 * @public
 */
export function setupDurationOf(tenths: number): string {
  const whole = Math.floor(Math.max(0, tenths))

  return whole < 100 ? `${(whole / 10).toFixed(1)}s` : `${Math.floor(whole / 10)}s`
}
