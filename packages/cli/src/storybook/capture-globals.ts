import type { StoryGlobals } from './read-stories.js'

/**
 * The global addon-a11y keeps its settings under. Its `afterEach` runs an axe scan on every story shown on its own
 * page unless `a11y.manual` is `true`, in Storybook 9.1, 10 and 11 alike.
 */
const a11yGlobal = 'a11y'

/**
 * Gives the globals every story URL of a Storybook sets, whatever the snapshot, from the globals the Storybook
 * declares: `{ a11y: { manual: true } }` when it declares addon-a11y's global, so the addon's scan, whose result never
 * changes the pixels, doesn't run before each capture; none when it doesn't, or when the page couldn't read them,
 * since Storybook warns about a global it doesn't declare.
 *
 * @public
 */
export function captureGlobalsOf(declaredGlobals: readonly string[] | null): StoryGlobals {
  return declaredGlobals?.includes(a11yGlobal) ? { [a11yGlobal]: { manual: true } } : {}
}
