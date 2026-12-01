import type { Decorator } from '@storybook/react-vite'
import type { PackageManager } from '../src/package-manager/package-manager'

/**
 * A Storybook's global decorator: starts every story with the package manager its `packageManager` parameter names,
 * npm unless given, as the head script restores the reader's choice before the first paint. Every command on the page
 * shows that form. A choice made in a picker lasts until the story renders again.
 * @public
 */
export const withPackageManager: Decorator = (Story, context) => {
  const packageManager: PackageManager = context.parameters.packageManager ?? 'npm'

  document.documentElement.dataset.pm = packageManager

  return <Story />
}
