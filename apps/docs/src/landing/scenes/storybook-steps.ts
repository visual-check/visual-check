/**
 * The modes the Storybook scene's story is checked in, in the order the addon lists them: one row each.
 * @public
 */
export const storybookModes = ['default', 'dark', 'mobile'] as const

/**
 * One of the modes the Storybook scene's story is checked in.
 * @public
 */
export type StorybookMode = (typeof storybookModes)[number]

/**
 * The Storybook scene's steps, in the order it shows them. The addon's picture lists the steps shown so far in
 * `data-shown`: the server renders all of them, the scene clears the list and adds each in turn, and
 * storybook-addon.module.css styles each step's part by its name. `checked` clears the panel's empty state, each mode
 * adds its row, `viewer` opens the image viewer, `diff` turns it to the visual diff, and `updated` swaps the check's
 * rows and viewer for the update's rows.
 * @public
 */
export const storybookSteps = ['checked', ...storybookModes, 'viewer', 'diff', 'updated'] as const

/**
 * One of the Storybook scene's steps.
 * @public
 */
export type StorybookStep = (typeof storybookSteps)[number]

/**
 * What the addon's status line says during the scene, by name, in order: it starts, captures each mode, finds the
 * visual diffs, updates each mode, and has written the baselines. The picture renders each one's words in a
 * `data-variant` of the status line, stacked, so the line never resizes, and the scene picks the one it says.
 * @public
 */
export const addonStatuses = [
  'starting',
  ...storybookModes.map((mode) => `capturing-${mode}` as const),
  'diffs',
  ...storybookModes.map((mode) => `updating-${mode}` as const),
  'written',
] as const

/**
 * One of the addon's status lines.
 * @public
 */
export type AddonStatus = (typeof addonStatuses)[number]
