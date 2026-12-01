/// <reference types="vite/client" />
import tokensCss from '../styles/tokens.css?raw'

/**
 * A token tokens.css declares: its custom property, its values and its usage note.
 */
export interface DesignToken {
  /**
   * The custom property, such as `--bg-page`.
   */
  name: string
  /**
   * The value as tokens.css writes it, in the light theme: a colour's hex code, a space's length.
   */
  value: string
  /**
   * The value in the dark theme: the dark theme's rule's, when it overrides the token, else `value`.
   */
  darkValue: string
  /**
   * The usage note in the comment after it, or an empty string when it has none.
   */
  note: string
}

// One declaration of a custom property, with the comment that may follow it on the same line.
const declaration = /^\s*(--[\w-]+)\s*:\s*([^;]*?)\s*;\s*(?:\/\*\s*(.*?)\s*\*\/)?\s*$/

/**
 * The tokens declared in the first rule of `css` whose selector is exactly `selector`, such as `:root` or
 * `:root, [data-theme="light"]`, in their order, keeping those whose name starts with `prefix`. Each value is the one
 * the rule writes, in both themes: `withDarkValues` adds the dark theme's.
 */
export function tokensIn(css: string, selector: string, prefix = '--'): DesignToken[] {
  const lines = css.split('\n')
  const start = lines.findIndex((line) => line.trim() === `${selector} {`)

  if (start === -1) {
    return []
  }

  const tokens: DesignToken[] = []

  for (const line of lines.slice(start + 1)) {
    if (line.trim() === '}') {
      break
    }

    const match = declaration.exec(line)

    if (match?.[1]?.startsWith(prefix)) {
      const value = match[2] ?? ''

      tokens.push({ name: match[1], value, darkValue: value, note: match[3] ?? '' })
    }
  }

  return tokens
}

/**
 * `tokens` with the dark theme's values from the rule of `css` whose selector is `darkSelector`, for the tokens it
 * overrides. The others keep their value in both themes.
 */
export function withDarkValues(tokens: DesignToken[], css: string, darkSelector: string): DesignToken[] {
  const overrides = new Map(tokensIn(css, darkSelector).map((token) => [token.name, token.value]))

  return tokens.map((token) => ({ ...token, darkValue: overrides.get(token.name) ?? token.value }))
}

// The rule that declares every colour and shadow, the light theme's, the dark theme's rule, which overrides some, and
// the rule that declares the tokens both themes share.
const themeRule = ':root, [data-theme="light"]'
const darkRule = '[data-theme="dark"]'
const sharedRule = ':root'

/**
 * The colour and shadow tokens whose name starts with `prefix`, with their values in both themes.
 */
function themeTokens(prefix = '--'): DesignToken[] {
  return withDarkValues(tokensIn(tokensCss, themeRule, prefix), tokensCss, darkRule)
}

/**
 * The tokens each foundation story shows, read from tokens.css with their values and notes, in the order the file
 * declares them.
 */
export const foundationTokens = {
  /**
   * Every colour, in the light theme's rule.
   */
  colours: () => themeTokens().filter((token) => !token.name.startsWith('--shadow-')),
  /**
   * The plates' register shadow and the raised shadow.
   */
  shadows: () => themeTokens('--shadow-'),
  /**
   * The space scale's steps.
   */
  spaces: () => tokensIn(tokensCss, sharedRule, '--space-'),
  /**
   * The corner radii.
   */
  radii: () => tokensIn(tokensCss, sharedRule, '--radius-'),
  /**
   * The easing curves.
   */
  easings: () => tokensIn(tokensCss, sharedRule, '--ease-'),
  /**
   * The motion durations.
   */
  durations: () => tokensIn(tokensCss, sharedRule, '--duration-'),
  /**
   * The type styles: `--text-h1` is the `type-h1` utility's.
   */
  typeStyles: () => tokensIn(tokensCss, sharedRule, '--text-'),
}
