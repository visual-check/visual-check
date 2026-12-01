import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * A file of the docs site: its path from the repo root, with forward slashes, and its text.
 *
 * @public
 */
export interface DocsSiteFile {
  /**
   * The path from the repo root, with forward slashes.
   */
  path: string
  /**
   * The file's text.
   */
  content: string
}

// The docs site's own source and the design system's, which the site is built from.
const docsSiteSources = ['apps/docs/src/', 'packages/design-system/src/']
const sourceExtensions = /\.(?:tsx?|css|mdx?)$/
// The design system's copied files: the one place the raw values live, and the font binaries.
const tokensFile = 'packages/design-system/src/styles/tokens.css'
const fontsFolder = 'packages/design-system/src/styles/fonts/'
// Pictures of other people's UI (a story's content, Storybook, GitHub, an agent's chat) keep the prototype's values.
const picturesFolder = 'apps/docs/src/landing/pictures/'

/**
 * Reads every `.ts`, `.tsx`, `.css`, `.mdx` and `.md` file under `apps/docs/src/` and `packages/design-system/src/`,
 * recursively, except `tokens.css`, the fonts and the landing page's pictures. A missing folder has no files.
 *
 * @public
 */
export function readDocsSiteFiles(root: URL): DocsSiteFile[] {
  const files: DocsSiteFile[] = []

  for (const source of docsSiteSources) {
    const sourcePath = fileURLToPath(new URL(source, root))

    if (!existsSync(sourcePath)) {
      continue
    }

    for (const entry of readdirSync(sourcePath, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !sourceExtensions.test(entry.name)) {
        continue
      }

      const fullPath = join(entry.parentPath, entry.name)
      const path = `${source}${relative(sourcePath, fullPath).split(sep).join('/')}`

      if (path !== tokensFile && !path.startsWith(fontsFolder) && !path.startsWith(picturesFolder)) {
        files.push({ path, content: readFileSync(fullPath, 'utf8') })
      }
    }
  }

  return files
}

interface Finding {
  /**
   * The 1-based line number.
   */
  line: number
  /**
   * What kind of value it is, such as `raw length`.
   */
  what: string
  /**
   * The offending text, quoted in the problem.
   */
  text: string
  /**
   * How to fix it.
   */
  hint: string
}

const tokenHint = 'use a token utility from design-system.css; add a missing value to the design system first'
const colourHint = 'use a colour token'
const lengthHint = 'use a size or space token'
const bareNumberHint =
  'use `border`, `outline-2`, `outline-offset-2`, `ring-2`, a `duration-*` token, `type-*` or a size token'

// A bracket group, with one level of nesting. Whatever it holds, quotes included, belongs to the token.
const bracketGroup = String.raw`\[(?:[^\][\s]|\[[^\][\s]*\])*\]`
// A parenthesis group, with one level of nesting.
const parenGroup = String.raw`\((?:[^()\s]|\([^()\s]*\))*\)`
// A class-like token: a run without whitespace, quotes, backticks or braces outside the groups.
const classLikeToken = new RegExp(`(?:${bracketGroup}|${parenGroup}|[^\\s"'\`{}[\\]()])+`, 'g')
// `p-[13px]`, `bg-page/[0.37]`: a bracket after a utility prefix or an opacity slash. The slash form needs a number or
// a custom property, so a path such as `app/[slug]` is not one.
const arbitraryBracket = /-\[|\/\[(?:[\d.]+%?\]|--)/
// `[--x:1px]`: a whole token that sets a property.
const arbitraryProperty = /^\[(?:--|[\w-]+:)/
// `w-(--x)`, `text-(length:--x)`, `bg-page/(--x)`: the custom-property shorthand.
const propertyShorthand = /[-/]\((?:[\w-]+:)?--[\w-]+\)/
const bareNumberUtilities = [
  /^-?(?:border|border-[trblxyse]|outline|outline-offset|ring|ring-offset|decoration|underline-offset|stroke)-[1-9]\d*$/,
  /^-?[a-z]+(?:-[a-z]+)*-px$/,
  /^-?(?:duration|delay)-[1-9]\d*$/,
  /^-?leading-[\w-]+$/,
  /^-?text-(?:xs|sm|base|lg|xl|\d?xl)$/,
]
// The only bare-number utilities DESIGN.md allows: the hairline and the focus ring, drawn inward inside a box that
// clips it.
const allowedBareNumbers = new Set(['outline-2', 'outline-offset-2', '-outline-offset-2', 'ring-2'])

// A hex colour is a colour unless `#` follows `href` or `url(` with any quote or brace between, `&` (an HTML entity),
// `](` (a Markdown link) or a path such as `/docs`: an anchor, a URL fragment or an entity.
const hexColour = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})(?!\w)/gi
const notAColour = /(?:(?:href|url)\W*|&|\]\(|\/[\w./-]*)$/
// A colour function name, not the end of a longer name (`getColor(`) or of `color-mix(`.
const colourFunction = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/g
const lengthUnits =
  'px|r?em|r?ex|r?ch|r?cap|r?ic|r?lh|[dsl]?v(?:h|w|i|b|min|max)|cq(?:w|h|i|b|min|max)|pt|pc|cm|mm|in|q'
// A number and a unit. The lookbehind keeps out digits inside names (`h1`, `space-24`) and after a dot (`1.2.3`).
const rawLength = new RegExp(String.raw`(?<![\w.])-?(?:\d+\.?\d*|\.\d+)(?:${lengthUnits})(?!\w)`, 'gi')

/**
 * Returns where a token's utility starts: after its last `:` outside brackets and parentheses.
 */
function utilityOffset(token: string): number {
  let depth = 0
  let offset = 0

  for (let index = 0; index < token.length; index++) {
    const character = token[index]

    if (character === '[' || character === '(') {
      depth++
    } else if (character === ']' || character === ')') {
      depth--
    } else if (character === ':' && depth === 0) {
      offset = index + 1
    }
  }

  return offset
}

/**
 * Finds the arbitrary Tailwind values, bare-number utilities, colour literals and raw lengths in one line, and the
 * character ranges of the arbitrary values, which the colour and length rules skip.
 */
function findInClassTokens(line: string, lineNumber: number): { findings: Finding[]; skipped: [number, number][] } {
  const findings: Finding[] = []
  const skipped: [number, number][] = []

  for (const match of line.matchAll(classLikeToken)) {
    // Drop the punctuation that ends a statement or a list item: `@apply p-[3px];`, `'a', 'b'`.
    const token = match[0].replace(/[;,.]+$/, '')
    const utilityStart = utilityOffset(token)
    const utility = token.slice(utilityStart)
    const isArbitrary =
      arbitraryBracket.test(utility) || arbitraryProperty.test(utility) || propertyShorthand.test(utility)
    // A variant's brackets are selectors, so only the utility's own span is skipped by the colour and length rules.
    const range: [number, number] = [match.index + utilityStart, match.index + token.length]

    if (isArbitrary) {
      findings.push({ line: lineNumber, what: 'arbitrary Tailwind value', text: token, hint: tokenHint })
      skipped.push(range)
    } else if (!allowedBareNumbers.has(utility) && bareNumberUtilities.some((pattern) => pattern.test(utility))) {
      findings.push({ line: lineNumber, what: 'utility that skips the tokens', text: token, hint: bareNumberHint })
    }
  }

  return { findings, skipped }
}

/**
 * Finds the colour literals and raw lengths in one line, outside the given character ranges.
 */
function findLiterals(line: string, lineNumber: number, skipped: [number, number][]): Finding[] {
  const findings: Finding[] = []
  const outside = (index: number) => !skipped.some(([start, end]) => index >= start && index < end)

  for (const match of line.matchAll(hexColour)) {
    if (outside(match.index) && !notAColour.test(line.slice(0, match.index))) {
      findings.push({ line: lineNumber, what: 'colour literal', text: match[0], hint: colourHint })
    }
  }

  for (const match of line.matchAll(colourFunction)) {
    if (outside(match.index)) {
      findings.push({ line: lineNumber, what: 'colour literal', text: match[0], hint: colourHint })
    }
  }

  for (const match of line.matchAll(rawLength)) {
    if (outside(match.index)) {
      findings.push({ line: lineNumber, what: 'raw length', text: match[0], hint: lengthHint })
    }
  }

  return findings
}

/**
 * Finds every ad hoc value in the files: arbitrary Tailwind values, colour literals, raw lengths and bare-number
 * utilities that skip the design tokens. Comments count too. Returns one problem per finding, sorted by path, then
 * line.
 *
 * @public
 */
export function findAdHocValues(files: DocsSiteFile[]): string[] {
  const problems: { path: string; line: number; message: string }[] = []

  for (const { path, content } of files) {
    content.split('\n').forEach((line, index) => {
      const lineNumber = index + 1
      const { findings: classFindings, skipped } = findInClassTokens(line, lineNumber)

      for (const finding of [...classFindings, ...findLiterals(line, lineNumber, skipped)]) {
        problems.push({
          path,
          line: lineNumber,
          message: `${path}:${lineNumber}: ${finding.what} \`${finding.text}\`: ${finding.hint}`,
        })
      }
    })
  }

  return problems.sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line).map((problem) => problem.message)
}
