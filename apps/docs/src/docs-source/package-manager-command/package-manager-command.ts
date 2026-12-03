/**
 * A package manager a docs page shows commands for, in tab order: the design system's list.
 */
type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun'

// How each package manager runs a package it hasn't installed, and a package.json script, as the landing page shows
// them (the design system's `commandFor`), and how it adds a dev dependency at the exact version, as init does.
const runPackage = { pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx' }
const runScript = { pnpm: 'pnpm', yarn: 'yarn', bun: 'bun run' }
const addDevExact = {
  pnpm: 'pnpm add --save-dev --save-exact',
  yarn: 'yarn add --dev --exact',
  bun: 'bun add --dev --exact',
}

/**
 * Gives an npm command in a package manager's form, line by line: `npx` runs a package, `npm run` a script, and the
 * `--` before a script's arguments goes, since the others pass them on without it. `npm install --save-dev
 * --save-exact` adds a dev dependency at its exact version. Any other line stays as it is.
 * @public
 */
export function commandIn(packageManager: PackageManager, npmCommand: string): string {
  if (packageManager === 'npm') {
    return npmCommand
  }

  return npmCommand
    .replace(/^npx /gm, `${runPackage[packageManager]} `)
    .replace(/^npm run (\S+)(?: --(?= |$))?/gm, `${runScript[packageManager]} $1`)
    .replace(/^npm install --save-dev --save-exact /gm, `${addDevExact[packageManager]} `)
}

/**
 * The tabs of an `npm` code block: one per package manager, each with the command in its form.
 * @public
 */
export const packageManagerTabs = (['npm', 'pnpm', 'yarn', 'bun'] as const).map((name) => ({
  name,
  command: (npmCommand: string) => commandIn(name, npmCommand),
}))
