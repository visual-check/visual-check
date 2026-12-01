import type { DesignToken } from './design-tokens'

/**
 * A token's value as tokens.css writes it, in the theme `<html>` shows: the dark theme's when `data-theme` is `dark`,
 * else the light theme's. Read from the file, not the page, so `storybook dev` and the static build, whose minifier
 * rewrites values, show the same.
 */
export function tokenValue(token: DesignToken): string {
  return document.documentElement.dataset.theme === 'dark' ? token.darkValue : token.value
}
