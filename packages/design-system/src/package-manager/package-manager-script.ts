import { packageManagerStorageKey, packageManagers } from './package-manager'

/**
 * The element the head script marks: `<html>`.
 */
interface PackageManagerRoot {
  setAttribute(name: string, value: string): void
}

/**
 * Shows the reader's package manager from the first paint: sets `<html data-pm>` to the stored choice, so
 * design-system.css shows that form of every command and no command changes under the reader. Storage can be blocked,
 * so it reads it inside `try`, and without a known choice it leaves npm showing. It runs as a string in the head, so it
 * is self-contained.
 */
function markPackageManager(root: PackageManagerRoot, readChoice: () => string | null, known: readonly string[]) {
  try {
    const choice = readChoice()

    if (choice !== null && known.includes(choice)) {
      root.setAttribute('data-pm', choice)
    }
  } catch {
    // Storage is blocked: npm shows.
  }
}

/**
 * The inline script for the root layout's `<head>`: it runs before the first paint. See `markPackageManager`.
 * @public
 */
export const packageManagerScript = `(${markPackageManager.toString()})(document.documentElement, function () { return localStorage.getItem(${JSON.stringify(packageManagerStorageKey)}) }, ${JSON.stringify(packageManagers)})`
