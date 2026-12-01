/**
 * The Storybook release lines visual-check supports, oldest first: the minimum and every major up to the newest. The
 * CLI holds the same range in `packages/cli/src/storybook/storybook-version.ts`, which the docs app can't import; the
 * test beside this file keeps the two the same.
 * @public
 */
export const supportedStorybooks = ['9.1', '10', '11'] as const
