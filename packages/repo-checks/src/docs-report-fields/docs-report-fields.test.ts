import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { repoRoot } from '../workspace/manifests.ts'
import { findReportPageProblems, jsonReferencePage, type ReportFields, readReportFields } from './docs-report-fields.ts'

const fields: ReportFields = {
  paths: ['command', 'snapshots', 'snapshots[].status', 'snapshots[].images.diff'],
  values: new Map([
    ['command', ['test', 'update']],
    ['snapshots[].status', ['passed', 'differs']],
  ]),
}

const page = `## The document

| Field | What it holds |
|---|---|
| \`command\` | The command: \`test\` or \`update\`. |
| \`snapshots\` | One entry per snapshot. |

| Field | What it holds |
|---|---|
| \`snapshots[].status\` | The outcome. |
| \`snapshots[].images.diff\` | The visual diff. |

## Values

### \`snapshots[].status\`

| Value | What it means |
|---|---|
| \`passed\` | It matched. |
| \`differs\` | It differs. |

### Other reasons

| Reason | What it means |
|---|---|
| \`nope\` | Not a field table. |
`

const problemsOf = (text: string) => findReportPageProblems(text, fields)

describe('findReportPageProblems', () => {
  it('passes a page that lists every path and value', () => {
    expect(problemsOf(page)).toEqual([])
  })

  it('reports a path with no row', () => {
    expect(problemsOf(page.replace('| `snapshots[].images.diff` | The visual diff. |\n', ''))).toEqual([
      "apps/docs/content/docs/(reference)/json-reference.mdx has no row for `snapshots[].images.diff`, a field of the report's types. Add one.",
    ])
  })

  it('reports a row with no path', () => {
    expect(problemsOf(page.replace('| `snapshots` |', '| `snapshots[].nope` | Extra. |\n| `snapshots` |'))).toEqual([
      "apps/docs/content/docs/(reference)/json-reference.mdx has a row for `snapshots[].nope`, which isn't a field of the report's types. Remove it or fix its path.",
    ])
  })

  it("reports a Field row whose first cell isn't code", () => {
    expect(problemsOf(page.replace('| `snapshots` |', '| snapshots |'))).toEqual([
      'apps/docs/content/docs/(reference)/json-reference.mdx has a row in a Field table whose first cell, "snapshots", isn\'t one field path in backticks. Write it as one.',
      "apps/docs/content/docs/(reference)/json-reference.mdx has no row for `snapshots`, a field of the report's types. Add one.",
    ])
  })

  it('reports a missing value and an extra value', () => {
    expect(problemsOf(page.replace('| `differs` | It differs. |', '| `orphan` | Extra. |'))).toEqual([
      "apps/docs/content/docs/(reference)/json-reference.mdx doesn't list the value `differs` of `snapshots[].status`. Add a row for it.",
      "apps/docs/content/docs/(reference)/json-reference.mdx lists the value `orphan` of `snapshots[].status`, which the report's types don't allow. Remove it.",
    ])
  })

  it('reports a value field with no heading', () => {
    expect(problemsOf(page.replace('### `snapshots[].status`', '### Statuses'))).toEqual([
      'apps/docs/content/docs/(reference)/json-reference.mdx has no heading `snapshots[].status`, in backticks, for that field\'s values. Add one, followed by a table whose header starts with "Value".',
      'apps/docs/content/docs/(reference)/json-reference.mdx has a Value table under the heading "Statuses", which isn\'t a status, reason or kind field of the report\'s types. Remove it or fix its heading.',
    ])
  })

  it('reports a value field with no Value table under its heading', () => {
    expect(problemsOf(page.replace('| Value | What it means |', '| Status | What it means |'))).toEqual([
      'apps/docs/content/docs/(reference)/json-reference.mdx has no table whose header starts with "Value" under the heading `snapshots[].status`. Add one listing that field\'s values.',
    ])
  })

  it("doesn't check the values of fields with another name", () => {
    expect(problemsOf(page.replace('`test` or `update`', '`test`'))).toEqual([])
  })

  it('ignores tables whose header starts with another word', () => {
    expect(problemsOf(page.replace('| `nope` | Not a field table. |', '| nope | Still not a field table. |'))).toEqual(
      [],
    )
  })

  it('ignores headings and tables inside code blocks', () => {
    const withCode = `${page}\n\`\`\`text\n# \`snapshots[].status\`\n| Field | x |\n|---|---|\n| \`nope\` | x |\n\`\`\`\n`

    expect(problemsOf(withCode)).toEqual([])
  })

  it('reports a field path listed in more than one row', () => {
    expect(problemsOf(page.replace('| `snapshots` |', '| `command` | Again. |\n| `snapshots` |'))).toEqual([
      'apps/docs/content/docs/(reference)/json-reference.mdx lists `command` in more than one row. Keep one.',
    ])
  })

  it("reports a Value row whose first cell isn't code", () => {
    expect(problemsOf(page.replace('| `differs` |', '| differs |'))).toEqual([
      'apps/docs/content/docs/(reference)/json-reference.mdx has a row in the Value table under `snapshots[].status` whose first cell, "differs", isn\'t one value in backticks. Write it as one.',
      "apps/docs/content/docs/(reference)/json-reference.mdx doesn't list the value `differs` of `snapshots[].status`. Add a row for it.",
    ])
  })

  it("reports a Value table under a heading that isn't a checked value field", () => {
    expect(problemsOf(page.replace('| Reason | What it means |', '| Value | What it means |'))).toEqual([
      'apps/docs/content/docs/(reference)/json-reference.mdx has a Value table under the heading "Other reasons", which isn\'t a status, reason or kind field of the report\'s types. Remove it or fix its heading.',
    ])
  })
})

/**
 * Reads the report's fields from a CLI index file with the given source, written to a temporary repo.
 */
function readFieldsOf(source: string): ReportFields {
  const root = mkdtempSync(join(tmpdir(), 'docs-report-fields-'))

  try {
    mkdirSync(join(root, 'packages/cli/src'), { recursive: true })
    writeFileSync(join(root, 'packages/cli/src/index.ts'), source)

    return readReportFields(pathToFileURL(`${root}/`))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

describe('readReportFields on small types', { timeout: 30_000 }, () => {
  it('reads fields, values and tuples of numbers as leaves', () => {
    const fields = readFieldsOf(
      "export interface Report { status: 'a' | 'b'; reason?: 'c' | null; size: [number, number]; items: { kind: 'd' }[] }",
    )

    expect(fields.paths).toEqual(['status', 'reason', 'size', 'items', 'items[].kind'])
    expect([...fields.values]).toEqual([
      ['status', ['a', 'b']],
      ['reason', ['c']],
      ['items[].kind', ['d']],
    ])
  })

  it('throws on a field with an index signature', () => {
    expect(() => readFieldsOf('export interface Report { counts: Record<string, number> }')).toThrow(/`counts`/)
  })

  it("throws on a status, reason or kind field whose values aren't all string literals", () => {
    expect(() => readFieldsOf('export interface Report { status: string }')).toThrow(/`status`/)
    expect(() =>
      readFieldsOf(`export interface Report { items: { reason: \`x-\${string}\` | 'y' | null }[] }`),
    ).toThrow(/`items\[\]\.reason`/)
  })

  it('throws on a tuple with object elements', () => {
    expect(() => readFieldsOf('export interface Report { size: [{ width: number }] }')).toThrow(/`size`/)
  })
})

describe('readReportFields on the real tree', { timeout: 30_000 }, () => {
  let report: ReportFields

  beforeAll(() => {
    report = readReportFields(repoRoot)
  })

  it('finds the fields of both commands and of nested arrays', () => {
    expect(report.paths).toEqual(
      expect.arrayContaining([
        'version',
        'counts.passed',
        'counts.written',
        'snapshots[].hints[].files[].url',
        'snapshots[].images.compared',
        'warnings[].stories[].story',
        'error.storybooks[].url',
      ]),
    )
  })

  it('treats a tuple as a leaf', () => {
    expect(report.paths).toContain('snapshots[].size.baseline')
    expect(report.paths.filter((path) => path.startsWith('snapshots[].size.baseline'))).toEqual([
      'snapshots[].size.baseline',
    ])
  })

  it('reads the string literal values of a field', () => {
    expect(report.values.get('snapshots[].status')?.toSorted()).toEqual([
      'broken',
      'deleted',
      'differs',
      'missing',
      'orphan',
      'passed',
      'written',
    ])
    expect(report.values.get('snapshots[].reason')).toEqual(expect.arrayContaining(['pixels', 'differs', 'unstable']))
  })

  it('lists every field and every status, reason and kind value of the report on the JSON reference page', () => {
    const text = readFileSync(new URL(jsonReferencePage, repoRoot), 'utf8')

    expect(findReportPageProblems(text, report)).toEqual([])
  })
})
