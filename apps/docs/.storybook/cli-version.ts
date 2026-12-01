// The Storybook's stand-in for src/landing/data/cli-version.ts (see main.ts): fixed versions, so the stories that show
// a version look the same after every release.

/**
 * The CLI's version in the stories.
 */
export function cliVersion(): string {
  return '1.2.3'
}

/**
 * The browser package's version in the stories.
 */
export function browserVersion(): string {
  return '157.0.0'
}
