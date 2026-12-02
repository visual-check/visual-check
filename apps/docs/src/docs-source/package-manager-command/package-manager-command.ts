/**
 * A package manager a docs page shows commands for, in tab order: the design system's list.
 */
type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun'

// How each package manager runs a package it hasn't installed, and a package.json script, as the landing page shows
// them (the design system's `commandFor`).
const runPackage = { pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx' }
const runScript = { pnpm: 'pnpm', yarn: 'yarn', bun: 'bun run' }

/**
 * Gives an npm command in a package manager's form, line by line: `npx` runs a package, `npm run` a script, and the
 * `--` before a script's arguments goes, since the others pass them on without it. Any other line stays as it is.
 * @public
 */
export function commandIn(packageManager: PackageManager, npmCommand: string): string {
  if (packageManager === 'npm') {
    return npmCommand
  }

  return npmCommand
    .replace(/^npx /gm, `${runPackage[packageManager]} `)
    .replace(/^npm run (\S+)(?: --(?= |$))?/gm, `${runScript[packageManager]} $1`)
}

/**
 * The tabs of an `npm` code block: one per package manager, each with the command in its form.
 * @public
 */
export const packageManagerTabs = (['npm', 'pnpm', 'yarn', 'bun'] as const).map((name) => ({
  name,
  command: (npmCommand: string) => commandIn(name, npmCommand),
}))
