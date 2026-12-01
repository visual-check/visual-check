/// <reference types="vite/client" />
import tokensCss from '../styles/tokens.css?raw'

/**
 * A token tokens.css declares: its custom property and its usage note.
 */
export interface DesignToken {
  /**
   * The custom property, such as `--bg-page`.
   */
  name: string
  /**
   * The usage note in the comment after it, or an empty string when it has none.
   */
  note: string
}

// One declaration of a custom property, with the comment that may follow it on the same line.
const declaration = /^\s*(--[\w-]+)\s*:[^;]*;\s*(?:\/\*\s*(.*?)\s*\*\/)?\s*$/

/**
 * The tokens declared in the first rule of `css` whose selector is exactly `selector`, such as `:root` or
 * `:root, [data-theme="light"]`, in their order, keeping those whose name starts with `prefix`. The values are left
 * out: a story reads each from the page, so it shows the theme's.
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
      tokens.push({ name: match[1], note: match[2] ?? '' })
    }
  }

  return tokens
}

// The rule that declares every colour and shadow, the light theme's (the dark theme's overrides some), and the rule
// that declares the tokens both themes share.
const themeRule = ':root, [data-theme="light"]'
const sharedRule = ':root'

/**
 * The tokens each foundation story shows, read from tokens.css with their notes, in the order the file declares them.
 */
export const foundationTokens = {
  /**
   * Every colour, in the light theme's rule.
   */
  colours: () => tokensIn(tokensCss, themeRule).filter((token) => !token.name.startsWith('--shadow-')),
  /**
   * The plates' register shadow and the raised shadow.
   */
  shadows: () => tokensIn(tokensCss, themeRule, '--shadow-'),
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
