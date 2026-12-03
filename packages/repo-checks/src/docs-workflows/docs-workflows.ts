import { readdirSync, readFileSync } from 'node:fs'

/**
 * The CI docs page and the copies of its full workflows.
 *
 * @public
 */
export interface CiPageAndCopies {
  /**
   * The page's MDX.
   */
  page: string
  /**
   * Each `.github/workflows/docs-*.yml` file's text, keyed by its file name.
   */
  copies: Map<string, string>
  /**
   * The `@visual-check/chromium` version the example project in `apps/docs/examples/ci/` installs, which its copies run.
   */
  browserVersion: string
}

/**
 * A line of a workflow and its line number in its file.
 */
interface Line {
  /**
   * The line's text.
   */
  text: string
  /**
   * The line number, from 1.
   */
  number: number
}

const ciPage = 'apps/docs/content/docs/(guides)/ci.mdx'
const workflowsFolder = '.github/workflows/'
// A full workflow on the CI page: a yaml block titled with its path.
const blockStart = /^```ya?ml\b.*\btitle="\.github\/workflows\/([^"]+)"/
const notShown = /#\s*docs: not shown\s*$/
const examplePackage = 'apps/docs/examples/ci/package.json'
// A page writes a browser version as a placeholder, such as `%browserImage%`, which the docs build fills.
const placeholder = /%([a-z][A-Za-z]*)%/g

/**
 * Reads the CI docs page and every `.github/workflows/docs-*.yml` copy of its workflows.
 *
 * @public
 */
export function readCiPageAndCopies(root: URL): CiPageAndCopies {
  const folder = new URL(workflowsFolder, root)
  const copies = new Map<string, string>()

  for (const name of readdirSync(folder)) {
    if (/^docs-.*\.yml$/.test(name)) {
      copies.set(name, readFileSync(new URL(name, folder), 'utf8'))
    }
  }

  const example: { devDependencies: Record<string, string> } = JSON.parse(
    readFileSync(new URL(examplePackage, root), 'utf8'),
  )

  return {
    page: readFileSync(new URL(ciPage, root), 'utf8'),
    copies,
    browserVersion: example.devDependencies['@visual-check/chromium'] ?? '',
  }
}

/**
 * Fills the placeholders a full workflow can use with the values for the example's browser version. A copy runs, so it
 * names a real image. Any other placeholder throws.
 */
function fillPlaceholders(line: string, browserVersion: string): string {
  return line.replace(placeholder, (_, name: string) => {
    if (name !== 'browserImage') {
      throw new Error(`${ciPage}: a full workflow uses %${name}%, which the workflow copy check can't fill`)
    }

    return `ghcr.io/visual-check/chromium:${browserVersion}`
  })
}

/**
 * Returns each full workflow on the page as its lines, placeholders filled, keyed by its file name in `.github/workflows/`.
 */
function workflowBlocks(page: string, browserVersion: string): Map<string, string[]> {
  const blocks = new Map<string, string[]>()
  let current: string[] | undefined

  for (const line of page.split('\n')) {
    const file = blockStart.exec(line)?.[1]

    if (current === undefined && file !== undefined) {
      current = []
      blocks.set(file, current)
    } else if (line === '```') {
      current = undefined
    } else {
      current?.push(fillPlaceholders(line, browserVersion))
    }
  }

  return blocks
}

/**
 * Drops the first `name:` line, which a copy may change.
 */
function withoutName(lines: Line[]): Line[] {
  const nameIndex = lines.findIndex((line) => line.text.startsWith('name:'))

  return nameIndex === -1 ? lines : lines.toSpliced(nameIndex, 1)
}

/**
 * Splits text into lines numbered from 1.
 */
function numbered(text: string): Line[] {
  return text.split('\n').map((line, index) => ({ text: line, number: index + 1 }))
}

/**
 * Returns a copy's lines as the page shows them: without its leading comment and blank lines, its `name:` line and
 * the lines that end in `# docs: not shown`.
 */
function shownLines(copy: string): Line[] {
  const lines = numbered(copy.trimEnd())
  const firstContent = lines.findIndex((line) => line.text.trim() !== '' && !line.text.startsWith('#'))

  return withoutName(lines.slice(firstContent === -1 ? lines.length : firstContent)).filter(
    (line) => !notShown.test(line.text),
  )
}

/**
 * Describes a copy's first line that differs from the page's. Only a line the copy has can be tagged, so the hint to
 * tag one is left out when the copy ends early.
 */
function differenceProblem(path: string, pageLine: Line | undefined, copyLine: Line | undefined): string {
  const location = `${path}:${copyLine?.number ?? 'end'}`
  const difference = `which has \`${pageLine?.text ?? '(nothing)'}\` where the copy has \`${copyLine?.text ?? '(nothing)'}\``

  if (copyLine === undefined) {
    return `${location}: differs from the CI page, ${difference}`
  }

  return `${location}: differs from the CI page, ${difference}; tag a line the page doesn't show with # docs: not shown`
}

/**
 * Finds every full workflow on the CI page whose copy in `.github/workflows/docs-<file>` is missing or differs from it,
 * and every copy with no workflow on the page. A copy may differ only in a leading comment, its `name:` and lines that
 * end in `# docs: not shown`. The page's `%browserImage%` stands for the image of the browser version the copies run.
 * Returns one problem per finding, naming a copy's first differing line.
 *
 * @public
 */
export function findWorkflowCopyProblems(
  page: string,
  copies: ReadonlyMap<string, string>,
  browserVersion: string,
): string[] {
  const blocks = workflowBlocks(page, browserVersion)
  const problems: string[] = []

  for (const [file, block] of blocks) {
    const path = `${workflowsFolder}docs-${file}`
    const copy = copies.get(`docs-${file}`)

    if (copy === undefined) {
      problems.push(`${workflowsFolder}${file} on the CI page has no copy at ${path}`)
      continue
    }

    const expected = withoutName(numbered(block.join('\n')))
    const actual = shownLines(copy)
    const index = expected.findIndex((line, lineIndex) => line.text !== actual[lineIndex]?.text)
    const firstDifference = index === -1 && actual.length > expected.length ? expected.length : index

    if (firstDifference !== -1) {
      problems.push(differenceProblem(path, expected[firstDifference], actual[firstDifference]))
    }
  }

  for (const name of copies.keys()) {
    if (!blocks.has(name.replace(/^docs-/, ''))) {
      problems.push(`${workflowsFolder}${name} copies no full workflow on the CI page (${ciPage})`)
    }
  }

  return problems
}
