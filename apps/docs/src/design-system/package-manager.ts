/**
 * The package managers the site shows commands for, in tab order.
 * @public
 */
export const packageManagers = ['npm', 'pnpm', 'yarn', 'bun'] as const

/**
 * A package manager the site shows commands for.
 * @public
 */
export type PackageManager = (typeof packageManagers)[number]

/**
 * A command the site shows: `init` sets visual-check up, `check` and `update` run the scripts `init` adds to
 * package.json.
 * @public
 */
export type CommandAction = 'init' | 'check' | 'update'

/**
 * Where the reader's choice is kept between visits.
 * @public
 */
export const packageManagerStorageKey = 'visual-check:package-manager'

// How each package manager runs a package it hasn't installed, and a package.json script.
const runPackage: Record<PackageManager, string> = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx' }
const runScript: Record<PackageManager, string> = { npm: 'npm run', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun run' }

/**
 * The command for an action in a package manager's form, such as `pnpm dlx @visual-check/cli init` or
 * `bun run visual:check`.
 * @public
 */
export function commandFor(packageManager: PackageManager, action: CommandAction): string {
  if (action === 'init') {
    return `${runPackage[packageManager]} @visual-check/cli init`
  }

  return `${runScript[packageManager]} visual:${action}`
}

/**
 * The command for an action in every package manager's form.
 * @public
 */
export function commandsFor(action: CommandAction): Record<PackageManager, string> {
  return Object.fromEntries(
    packageManagers.map((packageManager) => [packageManager, commandFor(packageManager, action)]),
  ) as Record<PackageManager, string>
}

/**
 * The package manager an `html[data-pm]` value names: npm when it is missing or unknown.
 * @public
 */
export function packageManagerFrom(value: string | null): PackageManager {
  return packageManagers.find((packageManager) => packageManager === value) ?? 'npm'
}

/**
 * Text that differs by package manager: one string, or one per package manager.
 * @public
 */
export type PackageManagerText = string | Readonly<Record<PackageManager, string>>

/**
 * The form of a text an `html[data-pm]` value names.
 * @public
 */
export function textFor(text: PackageManagerText, value: string | null): string {
  return typeof text === 'string' ? text : text[packageManagerFrom(value)]
}

/**
 * Shows a package manager's form of every command on the page, by setting `<html data-pm>`, and keeps the choice for
 * the next visit. Storage can be blocked, so getting it and writing to it are both inside `try`: the choice then lasts
 * until the page closes.
 * @public
 */
export function choosePackageManager(
  packageManager: PackageManager,
  root: Pick<Element, 'setAttribute'>,
  storage: () => Pick<Storage, 'setItem'>,
) {
  root.setAttribute('data-pm', packageManager)

  try {
    storage().setItem(packageManagerStorageKey, packageManager)
  } catch {
    // Storage is blocked: the choice lasts until the page closes.
  }
}
