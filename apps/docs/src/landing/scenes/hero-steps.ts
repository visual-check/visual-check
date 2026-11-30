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
