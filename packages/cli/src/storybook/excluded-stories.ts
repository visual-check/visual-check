import { posix } from 'node:path'
import type { Story } from './read-stories.js'

/**
 * A Storybook's stories split by its `exclude` globs.
 *
 * @public
 */
export interface ExcludedStories {
  /**
   * The stories whose stories file no glob matches, in index order.
   */
  kept: Story[]
  /**
   * The stories whose stories file a glob matches, in index order.
   */
  excluded: Story[]
  /**
   * Each glob that matches no stories file, as written, in the order given.
   */
  unmatched: string[]
}

/**
 * Drops any `./` a path or glob starts with, since `index.json`'s import paths start so and globs may or may not.
 */
function withoutDotSlash(path: string): string {
  return path.replace(/^(\.\/)+/, '')
}

/**
 * Splits a Storybook's stories by its `exclude` globs, which are relative to the Storybook's folder, as `importPath`
 * is. A story is excluded when a glob matches its stories file, as `path.matchesGlob` matches: `*` and `**` skip names
 * that start with `.`, and a leading `./` on either side doesn't count. Also gives each glob that matches no stories
 * file.
 *
 * @public
 */
export function excludeStories(stories: readonly Story[], globs: readonly string[]): ExcludedStories {
  const patterns = globs.map((glob) => ({ glob, pattern: withoutDotSlash(glob), matched: false }))
  const kept: Story[] = []
  const excluded: Story[] = []

  for (const story of stories) {
    const file = withoutDotSlash(story.importPath)
    let matched = false

    for (const entry of patterns) {
      if (posix.matchesGlob(file, entry.pattern)) {
        entry.matched = true
        matched = true
      }
    }

    ;(matched ? excluded : kept).push(story)
  }

  return { kept, excluded, unmatched: patterns.filter(({ matched }) => !matched).map(({ glob }) => glob) }
}
