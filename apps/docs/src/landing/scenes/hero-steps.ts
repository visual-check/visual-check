/**
 * The hero scene's chapters, in order, as its controls name them: the snapshot prints over the baseline, the change
 * reshapes the button, and the changed pixels are counted.
 * @public
 */
export const heroChapters = ['snapshot', 'change', 'count'] as const

/**
 * The hero scene's steps, in the order it shows them. The plates list the steps shown so far in `data-shown`: the
 * server renders all of them, the scene clears the list and adds each in turn, and button-plates.module.css styles
 * each step's part by its name.
 * @public
 */
export const heroSteps = ['baseline', 'snapshot', 'ink', 'change', 'mark', 'done'] as const

/**
 * One of the hero scene's steps.
 * @public
 */
export type HeroStep = (typeof heroSteps)[number]
