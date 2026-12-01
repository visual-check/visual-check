/**
 * The stories of the design system's Storybook (`packages/design-system`), in the order its `index.json` lists them,
 * so in the order `update` writes their baselines: each in the light theme, then in the `dark` mode. Each entry is a
 * component's ID prefix and its stories' names, space-separated, which keeps the list short in the scene's chunk. They
 * are the 82 baselines a real first `update` wrote on 2026-12-01 (how: the header of example-run.ts).
 */
const storyGroups: readonly (readonly [string, string])[] = [
  ['components-button', 'default variants hover active links small'],
  ['components-codeblock', 'terminal file without-bar with-note command large-command-with-copy-button inline'],
  ['components-commandblock', 'npm pnpm yarn bun'],
  ['components-copybutton', 'in-code-bar'],
  ['foundations-colours', 'default'],
  ['foundations-motion', 'default'],
  ['foundations-radius', 'default'],
  ['foundations-shadows', 'default'],
  ['foundations-spacing', 'default'],
  ['foundations-type', 'default'],
  ['components-icons', 'default large'],
  ['components-logo', 'default small'],
  ['components-packagemanagertabs', 'default bun-chosen two-pickers'],
  ['components-printmarks', 'default margin-notes'],
  ['components-statusbadge', 'default states run-summary'],
  ['components-textlink', 'default in-a-sentence'],
  ['components-themeswitch', 'default'],
  ['components-themetoggle', 'default hover'],
]

/**
 * The keys of the first-run terminal's baselines, in the order the update script writes them: a story's ID, then the
 * same with `.dark` for its dark mode.
 * @public
 */
export const firstRunBaselines: readonly string[] = storyGroups.flatMap(([component, stories]) =>
  stories.split(' ').flatMap((story) => [`${component}--${story}`, `${component}--${story}.dark`]),
)
