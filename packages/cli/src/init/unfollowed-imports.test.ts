import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  fallowFailureOf,
  fallowFailureWarningOf,
  findUnfollowedImports,
  importsInFiles,
  isInstalledIn,
  type UnfollowedImport,
  unfollowedImportsOf,
  unfollowedImportsWarningOf,
} from './unfollowed-imports.js'

/**
 * The temporary folders the tests made, removed after each test.
 */
const temporaryFolders: string[] = []

afterEach(() => {
  for (const folder of temporaryFolders.splice(0)) {
    rmSync(folder, { recursive: true, force: true })
  }
})

/**
 * An `IsInstalled` that finds no package anywhere.
 */
const installedNowhere = () => false

/**
 * A Fallow document with the given unresolved imports and unlisted dependencies.
 */
function documentOf(unresolved: unknown[], unlisted: unknown[]) {
  return { unresolved_imports: unresolved, unlisted_dependencies: unlisted }
}

/**
 * What `unfollowedImportsOf` throws for a document without both lists.
 */
const noLists = "Fallow's output has no unresolved_imports or unlisted_dependencies list."

/**
 * What `unfollowedImportsOf` throws for an unlisted dependency it can't read.
 */
const badUnlisted = "Fallow's output holds an unlisted dependency in a shape visual-check can't read."

/**
 * What `unfollowedImportsOf` throws for an unlisted dependency without importing files.
 */
const noUnlistedPaths = "Fallow's output holds an unlisted dependency without the files that import it."

/**
 * What `unfollowedImportsOf` throws for an unresolved import it can't read.
 */
const badUnresolved = "Fallow's output holds an unresolved import in a shape visual-check can't read."

describe('unfollowedImportsOf', () => {
  it('reads an unlisted dependency', () => {
    const document = documentOf([], [{ package_name: 'a', imported_from: [{ path: 'x.js', line: 1 }] }])

    expect(unfollowedImportsOf(document, installedNowhere)).toEqual([{ specifier: 'a', paths: ['x.js'] }])
  })

  it('reads several unlisted dependencies with several paths', () => {
    const document = documentOf(
      [],
      [
        { package_name: 'a', imported_from: [{ path: 'x.js' }, { path: 'y.js' }] },
        { package_name: '@s/b', imported_from: [{ path: 'z/w.ts' }] },
      ],
    )

    expect(unfollowedImportsOf(document, installedNowhere)).toEqual([
      { specifier: 'a', paths: ['x.js', 'y.js'] },
      { specifier: '@s/b', paths: ['z/w.ts'] },
    ])
  })

  it('keeps the files where an unlisted dependency is not installed, and leaves out one installed everywhere', () => {
    const document = documentOf(
      [],
      [
        { package_name: 'a', imported_from: [{ path: 'x.js' }, { path: 'y.js' }] },
        { package_name: 'b', imported_from: [{ path: 'x.js' }] },
      ],
    )
    const isInstalled = (name: string, path: string) => name === 'b' || path === 'x.js'

    expect(unfollowedImportsOf(document, isInstalled)).toEqual([{ specifier: 'a', paths: ['y.js'] }])
  })

  it('gives the files `/`-separated when Fallow writes them with backslashes', () => {
    const document = documentOf(
      [{ path: 'src\\alias\\a.ts', specifier: '@/x' }],
      [{ package_name: 'b', imported_from: [{ path: 'apps\\web\\b.ts' }] }],
    )

    expect(unfollowedImportsOf(document, installedNowhere)).toEqual([
      { specifier: '@/x', paths: ['src/alias/a.ts'] },
      { specifier: 'b', paths: ['apps/web/b.ts'] },
    ])
  })

  it('reads the unresolved imports that are not paths, joining the files of one specifier', () => {
    const document = documentOf(
      [
        { path: 'a.ts', specifier: '@/x', line: 1 },
        { path: 'a.ts', specifier: './missing.js' },
        { path: 'b.ts', specifier: '../up.js' },
        { path: 'b.ts', specifier: '/abs.js' },
        { path: 'b.ts', specifier: '@/x' },
        { path: 'c.ts', specifier: '#lib/z' },
      ],
      [],
    )

    expect(unfollowedImportsOf(document, installedNowhere)).toEqual([
      { specifier: '@/x', paths: ['a.ts', 'b.ts'] },
      { specifier: '#lib/z', paths: ['c.ts'] },
    ])
  })

  it('gives unresolved imports before unlisted dependencies, joining a specifier found in both', () => {
    const document = documentOf(
      [{ path: 'a.ts', specifier: 'x' }],
      [
        { package_name: 'y', imported_from: [{ path: 'b.ts' }] },
        { package_name: 'x', imported_from: [{ path: 'a.ts' }, { path: 'c.ts' }] },
      ],
    )

    expect(unfollowedImportsOf(document, installedNowhere)).toEqual([
      { specifier: 'x', paths: ['a.ts', 'c.ts'] },
      { specifier: 'y', paths: ['b.ts'] },
    ])
  })

  it('reads none', () => {
    expect(unfollowedImportsOf(documentOf([], []), installedNowhere)).toEqual([])
  })

  it.each([
    [null, noLists],
    [[], noLists],
    [{}, noLists],
    [{ unresolved_imports: [] }, noLists],
    [{ unlisted_dependencies: [] }, noLists],
    [{ unresolved_imports: [], unlisted_dependencies: 'a' }, noLists],
    [documentOf([], [{ package_name: 1 }]), badUnlisted],
    [documentOf([], [{ package_name: 'a' }]), noUnlistedPaths],
    [documentOf([], [{ package_name: 'a', imported_from: [] }]), noUnlistedPaths],
    [documentOf([], [{ package_name: 'a', imported_from: [{ path: 'x.js' }, {}] }]), noUnlistedPaths],
    [documentOf([{ path: 'a.ts' }], []), badUnresolved],
    [documentOf([{ specifier: 'x' }], []), badUnresolved],
  ])('throws on the malformed document %j', (document, message) => {
    expect(() => unfollowedImportsOf(document, installedNowhere)).toThrow(new Error(message))
  })
})

/**
 * Makes a temporary folder with a `node_modules/<name>` folder for each name, under the folder it's listed with.
 */
function folderWith(installed: Record<string, string[]>): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'visual-check-installed-')))

  temporaryFolders.push(root)

  for (const [folder, names] of Object.entries(installed)) {
    for (const name of names) {
      mkdirSync(join(root, folder, 'node_modules', name), { recursive: true })
    }
  }

  return root
}

describe('isInstalledIn', () => {
  it('finds a package in the folder of the file', () => {
    const isInstalled = isInstalledIn(folderWith({ 'packages/a': ['x'] }))

    expect(isInstalled('x', 'packages/a/src.ts')).toBe(true)
  })

  it('finds a package the root hoists, and a scoped workspace package linked there', () => {
    const isInstalled = isInstalledIn(folderWith({ '.': ['clsx', '@mantine/core'] }))

    expect(isInstalled('clsx', 'packages/@docs/demos/src/a.tsx')).toBe(true)
    expect(isInstalled('@mantine/core', 'packages/@docs/demos/src/a.tsx')).toBe(true)
  })

  it('finds no package installed in a sibling folder, or not installed at all', () => {
    const isInstalled = isInstalledIn(folderWith({ 'packages/b': ['x'] }))

    expect(isInstalled('x', 'packages/a/src.ts')).toBe(false)
    expect(isInstalled('leftpad-zz', 'a.js')).toBe(false)
  })

  it('looks no higher than the root', () => {
    const outer = folderWith({ '.': ['x'] })

    mkdirSync(join(outer, 'project'))

    expect(isInstalledIn(join(outer, 'project'))('x', 'a.js')).toBe(false)
  })
})

describe('unfollowedImportsWarningOf', () => {
  it('says nothing for none', () => {
    expect(unfollowedImportsWarningOf([])).toBeUndefined()
  })

  it('names one import with its first path', () => {
    expect(unfollowedImportsWarningOf([{ specifier: '@/a', paths: ['x.ts', 'y.ts'] }])).toBe(
      "Warning: visual-check can't follow the import @/a in x.ts, so it can't tell which stories a change behind it " +
        "affects. If it's an alias, declare it in paths in tsconfig.json. If it's a package, install it.",
    )
  })

  /**
   * The first `count` of the imports a, b, c, d and e, each in one file.
   */
  function imports(count: number): UnfollowedImport[] {
    return ['a', 'b', 'c', 'd', 'e'].slice(0, count).map((specifier) => ({ specifier, paths: [`${specifier}.js`] }))
  }

  /**
   * The warning for several imports, named as `names`.
   */
  function severalWarningOf(names: string): string {
    return (
      `Warning: visual-check can't follow the imports ${names}, so it can't tell which stories a change behind them ` +
      "affects. If they're aliases, declare them in paths in tsconfig.json. If they're packages, install them."
    )
  }

  it('names two imports', () => {
    expect(unfollowedImportsWarningOf(imports(2))).toBe(severalWarningOf('a in a.js and b in b.js'))
  })

  it('names three imports', () => {
    expect(unfollowedImportsWarningOf(imports(3))).toBe(severalWarningOf('a in a.js, b in b.js and c in c.js'))
  })

  it('names the first three of five imports, and counts the rest', () => {
    expect(unfollowedImportsWarningOf(imports(5))).toBe(severalWarningOf('a in a.js, b in b.js, c in c.js and 2 more'))
  })
})

describe('importsInFiles', () => {
  it('keeps the imports whose files are all in the set', () => {
    const imports = [
      { specifier: '@/a', paths: ['src/a.ts'] },
      { specifier: 'b', paths: ['src/b.ts'] },
    ]

    expect(importsInFiles(imports, new Set(['src/a.ts', 'src/b.ts']))).toEqual(imports)
  })

  it('keeps only the files in the set', () => {
    const imports = [{ specifier: '@/a', paths: ['electron/x.ts', 'src/a.ts', 'examples/y.ts'] }]

    expect(importsInFiles(imports, new Set(['src/a.ts']))).toEqual([{ specifier: '@/a', paths: ['src/a.ts'] }])
  })

  it('drops an import with no file in the set, and keeps the others in order', () => {
    const imports = [
      { specifier: 'c', paths: ['src/c.ts'] },
      { specifier: 'electron', paths: ['electron/main.ts'] },
      { specifier: 'a', paths: ['src/a.ts'] },
    ]

    expect(importsInFiles(imports, new Set(['src/a.ts', 'src/c.ts']))).toEqual([
      { specifier: 'c', paths: ['src/c.ts'] },
      { specifier: 'a', paths: ['src/a.ts'] },
    ])
  })

  it('gives none for an empty set', () => {
    expect(importsInFiles([{ specifier: 'a', paths: ['a.ts'] }], new Set())).toEqual([])
  })
})

describe('fallowFailureOf', () => {
  it('names the timeout when the process was killed', () => {
    expect(fallowFailureOf({ killed: true, stderr: 'x', code: 1 })).toBe("Fallow didn't finish within 120 s.")
  })

  it('gives the first non-empty line of stderr', () => {
    expect(fallowFailureOf({ stderr: '\n  \n boom \nmore\n', code: 2 })).toBe('boom')
  })

  it('gives the exit code when stderr is empty', () => {
    expect(fallowFailureOf({ stderr: '', code: 2 })).toBe('exit code 2')
  })

  it('gives the message, or a fallback, when there is no exit code', () => {
    expect(fallowFailureOf({ code: 'ENOENT', message: 'spawn failed' })).toBe('spawn failed')
    expect(fallowFailureOf({})).toBe('it failed')
  })
})

describe('fallowFailureWarningOf', () => {
  it('words an error and a thrown text', () => {
    expect(fallowFailureWarningOf(new Error('boom'))).toBe("Warning: Fallow couldn't check the imports: boom")
    expect(fallowFailureWarningOf('bang')).toBe("Warning: Fallow couldn't check the imports: bang")
  })
})

/**
 * Makes a git repo in a temporary folder with a `package.json` and `a.js`. It imports `leftpad-zz`, which isn't
 * installed, the alias `@/x`, the missing file `./missing.js`, and `clsx`, which `node_modules` holds although
 * `package.json` doesn't list it.
 */
function createProject(): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'visual-check-fallow-')))
  const clsx = join(root, 'node_modules', 'clsx')

  temporaryFolders.push(root)
  execFileSync('git', ['init', '--quiet'], { cwd: root })
  writeFileSync(join(root, 'package.json'), '{"name":"x","version":"1.0.0","type":"module","main":"a.js"}')
  writeFileSync(join(root, 'a.js'), "import 'leftpad-zz'\nimport '@/x'\nimport './missing.js'\nimport 'clsx'\n")
  mkdirSync(clsx, { recursive: true })
  writeFileSync(join(clsx, 'package.json'), '{"name":"clsx","version":"1.0.0","main":"index.js"}')
  writeFileSync(join(clsx, 'index.js'), 'module.exports = 1\n')

  return root
}

describe('findUnfollowedImports', () => {
  it("runs Fallow on a project, keeps the imports the graph can't follow, and leaves no .fallow folder", async () => {
    const root = createProject()

    expect(await findUnfollowedImports(root)).toEqual([
      { specifier: '@/x', paths: ['a.js'] },
      { specifier: 'leftpad-zz', paths: ['a.js'] },
    ])
    expect(existsSync(join(root, '.fallow'))).toBe(false)
  }, 60_000)

  it("throws Fallow's own message when its config is broken", async () => {
    const root = createProject()

    writeFileSync(join(root, '.fallowrc.json'), '{ nope')

    await expect(findUnfollowedImports(root)).rejects.toThrow(/Failed to parse config file/)
  }, 60_000)
})
