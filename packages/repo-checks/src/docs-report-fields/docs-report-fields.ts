import { fileURLToPath } from 'node:url'
import ts from 'typescript5'

/**
 * The fields of the report's types, each by its full path, such as `snapshots[].images.diff`.
 *
 * @public
 */
export interface ReportFields {
  /**
   * Every field path, in the order found.
   */
  paths: string[]
  /**
   * The string literal values of each field path that has any.
   */
  values: Map<string, string[]>
}

/**
 * A table on the page, with the heading it sits under.
 */
interface Table {
  /**
   * The text of the last heading before the table, or an empty string.
   */
  heading: string
  /**
   * The header's cells.
   */
  header: string[]
  /**
   * Each row's cells, after the separator.
   */
  rows: string[][]
}

/**
 * The headings and tables of the page, outside its code blocks.
 */
interface Page {
  /**
   * Each heading's text, in order.
   */
  headings: string[]
  /**
   * Each table, in order.
   */
  tables: Table[]
}

/**
 * The first cells of a table's rows that are one code span, and a problem for each that isn't.
 */
interface CodeCells {
  /**
   * The text inside each code span.
   */
  texts: string[]
  /**
   * One problem per first cell that isn't one code span.
   */
  problems: string[]
}

/**
 * The JSON reference page, relative to the repo root.
 *
 * @public
 */
export const jsonReferencePage = 'apps/docs/content/docs/(reference)/json-reference.mdx'

const reportEntry = 'packages/cli/src/index.ts'
// The fields whose values the page lists in a `Value` table.
const valueFieldNames = new Set(['status', 'reason', 'kind'])
const headingLine = /^#{1,4} (.*)$/
const codeSpan = /^`([^`]+)`$/

/**
 * Returns a type's parts: a union's members, or the type itself.
 */
function partsOf(type: ts.Type): ts.Type[] {
  if (type.isUnion()) {
    return type.types
  }

  return [type]
}

/**
 * Names a field path in an error, the top level as `Report`.
 */
function nameOf(path: string): string {
  return path === '' ? 'Report' : `\`${path}\``
}

/**
 * Throws on a tuple with object elements, whose fields the walk can't list.
 */
function assertNoObjectTuple(checker: ts.TypeChecker, type: ts.Type, path: string): void {
  const objectFlags = ts.TypeFlags.Object | ts.TypeFlags.Intersection
  const tupleElements = checker.isTupleType(type) ? checker.getTypeArguments(type as ts.TypeReference) : []

  if (tupleElements.some((element) => element.flags & objectFlags)) {
    throw new Error(
      `${nameOf(path)} is a tuple with object elements, so the JSON reference check can't list its fields`,
    )
  }
}

/**
 * Throws when a `status`, `reason` or `kind` field can be something other than a string literal, `null` or
 * `undefined`, because the page couldn't list its values.
 */
function assertLiteralValues(parts: readonly ts.Type[], path: string): void {
  const allowed = ts.TypeFlags.StringLiteral | ts.TypeFlags.Null | ts.TypeFlags.Undefined

  if (valueFieldNames.has(path.split('.').at(-1) ?? '') && parts.some((part) => !(part.flags & allowed))) {
    throw new Error(
      `${nameOf(path)} can hold more than string literals, so the JSON reference check can't list its values`,
    )
  }
}

/**
 * Gathers the properties of object and intersection types by name, each with its types across them. Arrays and tuples
 * are left out. Throws on an object with an index signature, such as `Record<string, X>`, whose fields it can't list.
 */
function propertiesOf(checker: ts.TypeChecker, types: readonly ts.Type[], path: string): Map<string, ts.Type[]> {
  const properties = new Map<string, ts.Type[]>()
  const objects = types.filter(
    (type) =>
      !checker.isArrayType(type) &&
      !checker.isTupleType(type) &&
      type.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection),
  )

  if (objects.some((type) => checker.getIndexInfosOfType(type).length > 0)) {
    throw new Error(`${nameOf(path)} has an index signature, so the JSON reference check can't list its fields`)
  }

  for (const property of objects.flatMap((type) => checker.getPropertiesOfType(type))) {
    properties.set(property.name, [...(properties.get(property.name) ?? []), checker.getTypeOfSymbol(property)])
  }

  return properties
}

/**
 * Reads the fields of the given types at a path: string literals become the path's values, arrays are walked through
 * their element types at `<path>[]`, and the properties of objects and intersections are walked together as one more
 * level. Tuples of non-objects and every other type are leaves. Throws on a shape it can't list. Each path is reached
 * once, because the report's types have no cycles.
 */
function walkTypes(checker: ts.TypeChecker, types: readonly ts.Type[], path: string, fields: ReportFields): void {
  const parts = types.flatMap(partsOf)
  const values = parts.flatMap((type) => (type.isStringLiteral() ? [type.value] : []))
  const arrays = parts.filter((type) => checker.isArrayType(type))
  const elementTypes = arrays.flatMap((type) => checker.getTypeArguments(type as ts.TypeReference).slice(0, 1))

  assertLiteralValues(parts, path)

  for (const part of parts) {
    assertNoObjectTuple(checker, part, path)
  }

  if (values.length > 0) {
    fields.values.set(path, [...new Set(values)])
  }

  for (const [name, nameTypes] of propertiesOf(checker, parts, path)) {
    const propertyPath = path === '' ? name : `${path}.${name}`

    fields.paths.push(propertyPath)
    walkTypes(checker, nameTypes, propertyPath, fields)
  }

  if (elementTypes.length > 0) {
    walkTypes(checker, elementTypes, `${path}[]`, fields)
  }
}

/**
 * Reads the fields of `Report`, which `@visual-check/cli` exports, with the TypeScript 5 API. Throws when the CLI's
 * index file or its `Report` export is missing.
 *
 * @public
 */
export function readReportFields(root: URL): ReportFields {
  const fileName = fileURLToPath(new URL(reportEntry, root))
  const program = ts.createProgram([fileName], {
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    target: ts.ScriptTarget.ES2022,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    types: [],
  })
  const checker = program.getTypeChecker()
  const sourceFile = program.getSourceFile(fileName)
  const moduleSymbol = sourceFile === undefined ? undefined : checker.getSymbolAtLocation(sourceFile)

  if (moduleSymbol === undefined) {
    throw new Error(`${reportEntry} doesn't exist or isn't a module, so the report's types can't be read`)
  }

  const exported = checker.getExportsOfModule(moduleSymbol).find((symbol) => symbol.name === 'Report')

  if (exported === undefined) {
    throw new Error(`${reportEntry} doesn't export Report, so the report's types can't be read`)
  }

  const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
  const fields: ReportFields = { paths: [], values: new Map() }

  walkTypes(checker, [checker.getDeclaredTypeOfSymbol(symbol)], '', fields)

  return fields
}

/**
 * Splits a table line into its trimmed cells.
 */
function cellsOf(line: string): string[] {
  return line
    .trim()
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim())
}

/**
 * Splits the page into lines, with each line of a code block, its fences included, blanked.
 */
function linesOutsideCode(page: string): string[] {
  let inCode = false

  return page.split('\n').map((line) => {
    const isFence = line.startsWith('```')

    inCode = isFence ? !inCode : inCode

    return inCode || isFence ? '' : line
  })
}

/**
 * Reads the page's headings and tables, skipping code blocks. A table is a run of lines that start with `|`, whose
 * first line is the header and second the separator.
 */
function readPage(page: string): Page {
  const parsed: Page = { headings: [], tables: [] }
  let current: Table | undefined

  for (const line of linesOutsideCode(page)) {
    const headingText = headingLine.exec(line)?.[1]?.trim()

    if (headingText !== undefined) {
      parsed.headings.push(headingText)
    }

    if (!line.startsWith('|')) {
      current = undefined
    } else if (current === undefined) {
      current = { heading: parsed.headings.at(-1) ?? '', header: cellsOf(line), rows: [] }
      parsed.tables.push(current)
    } else if (!/^\|[\s|:-]+\|?$/.test(line.trim())) {
      current.rows.push(cellsOf(line))
    }
  }

  return parsed
}

/**
 * Reads the first cell of each row of a table as one code span. `where` and `what` name the row and the cell's
 * expected content in a problem.
 */
function readCodeCells(table: Table, where: string, what: string): CodeCells {
  const cells: CodeCells = { texts: [], problems: [] }

  for (const [firstCell = ''] of table.rows) {
    const text = codeSpan.exec(firstCell)?.[1]

    if (text === undefined) {
      cells.problems.push(
        `${jsonReferencePage} has ${where} whose first cell, "${firstCell}", isn't one ${what} in backticks. Write it as one.`,
      )
    } else {
      cells.texts.push(text)
    }
  }

  return cells
}

/**
 * Finds every field the page's `Field` tables miss, list twice or list wrongly.
 */
function findFieldProblems(tables: readonly Table[], fields: ReportFields): string[] {
  const cells = tables
    .filter((table) => table.header[0] === 'Field')
    .map((table) => readCodeCells(table, 'a row in a Field table', 'field path'))
  const pagePaths = cells.flatMap((tableCells) => tableCells.texts)
  const repeated = new Set(pagePaths.filter((path, index) => pagePaths.indexOf(path) !== index))

  return [
    ...cells.flatMap((tableCells) => tableCells.problems),
    ...[...repeated].map((path) => `${jsonReferencePage} lists \`${path}\` in more than one row. Keep one.`),
    ...fields.paths
      .filter((path) => !pagePaths.includes(path))
      .map((path) => `${jsonReferencePage} has no row for \`${path}\`, a field of the report's types. Add one.`),
    ...pagePaths
      .filter((path) => !fields.paths.includes(path))
      .map(
        (path) =>
          `${jsonReferencePage} has a row for \`${path}\`, which isn't a field of the report's types. Remove it or fix its path.`,
      ),
  ]
}

/**
 * Finds the values of one field that the `Value` table under its heading misses or lists wrongly, or the missing
 * heading or table.
 */
function findFieldValueProblems(path: string, values: readonly string[], page: Page): string[] {
  const headingText = `\`${path}\``

  if (!page.headings.includes(headingText)) {
    return [
      `${jsonReferencePage} has no heading ${headingText}, in backticks, for that field's values. Add one, followed by a table whose header starts with "Value".`,
    ]
  }

  const table = page.tables.find((candidate) => candidate.heading === headingText && candidate.header[0] === 'Value')

  if (table === undefined) {
    return [
      `${jsonReferencePage} has no table whose header starts with "Value" under the heading ${headingText}. Add one listing that field's values.`,
    ]
  }

  const cells = readCodeCells(table, `a row in the Value table under ${headingText}`, 'value')
  const missing = values.filter((value) => !cells.texts.includes(value))
  const extra = cells.texts.filter((value) => !values.includes(value))

  return [
    ...cells.problems,
    ...missing.map(
      (value) => `${jsonReferencePage} doesn't list the value \`${value}\` of \`${path}\`. Add a row for it.`,
    ),
    ...extra.map(
      (value) =>
        `${jsonReferencePage} lists the value \`${value}\` of \`${path}\`, which the report's types don't allow. Remove it.`,
    ),
  ]
}

/**
 * Finds every `status`, `reason` and `kind` value the page's `Value` tables miss or list wrongly, and every `Value`
 * table under a heading that isn't one of those fields.
 */
function findValueProblems(page: Page, fields: ReportFields): string[] {
  const checked = [...fields.values].filter(([path]) => valueFieldNames.has(path.split('.').at(-1) ?? ''))
  const checkedHeadings = checked.map(([path]) => `\`${path}\``)
  const strayTables = page.tables.filter(
    (table) => table.header[0] === 'Value' && !checkedHeadings.includes(table.heading),
  )

  return [
    ...checked.flatMap(([path, values]) => findFieldValueProblems(path, values, page)),
    ...strayTables.map(
      (table) =>
        `${jsonReferencePage} has a Value table under the heading "${table.heading}", which isn't a status, reason or kind field of the report's types. Remove it or fix its heading.`,
    ),
  ]
}

/**
 * Compares the JSON reference page with the report's fields. Each row of a table whose header starts with `Field`
 * names one field by its full path in backticks, and every field needs exactly one row. Each `status`, `reason` and
 * `kind` field has a heading that is its path in backticks, followed by a table whose header starts with `Value` that
 * lists exactly its values, each in backticks. Code blocks are skipped. Returns one problem per finding.
 *
 * @public
 */
export function findReportPageProblems(page: string, fields: ReportFields): string[] {
  const parsed = readPage(page)

  return [...findFieldProblems(parsed.tables, fields), ...findValueProblems(parsed, fields)]
}
