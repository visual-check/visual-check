import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { repoRoot } from '../workspace/manifests.ts'
import { type DocsSiteFile, findAdHocValues, readDocsSiteFiles } from './docs-site-tokens.ts'

/**
 * Builds a docs site file at the given repo-relative path with the given content.
 */
const file = (path: string, content: string): DocsSiteFile => ({ path, content })

/**
 * Runs the check on one line of a component and returns the text each finding quotes.
 */
const quoted = (line: string) =>
  findAdHocValues([file('apps/docs/src/app/x.tsx', line)]).map((problem) => /`([^`]+)`: /.exec(problem)?.[1])

describe('findAdHocValues', () => {
  describe('arbitrary Tailwind values', () => {
    it.each([
      ['p-[13px]', 'p-[13px]'],
      ['bg-[#fff]', 'bg-[#fff]'],
      ['text-[15px]', 'text-[15px]'],
      ['max-w-[60ch]', 'max-w-[60ch]'],
      ['[--x:1px]', '[--x:1px]'],
      ["font-['Inter']", "font-['Inter']"],
      ["bg-[url('/a.png')]", "bg-[url('/a.png')]"],
      ["before:content-['']", "before:content-['']"],
      ['transition-[color,opacity]', 'transition-[color,opacity]'],
      ['md:p-[13px]', 'md:p-[13px]'],
      ['bg-page/[0.37]', 'bg-page/[0.37]'],
      ['bg-page/(--x)', 'bg-page/(--x)'],
      ['text-(length:--x)', 'text-(length:--x)'],
      ['bg-(color:--brand-cyan)', 'bg-(color:--brand-cyan)'],
      ['w-(--x)', 'w-(--x)'],
      ['bg-(--brand-cyan)', 'bg-(--brand-cyan)'],
    ])('fails %s', (token, text) => {
      expect(quoted(`<div className="mx-auto ${token} flex" />`)).toEqual([text])
    })

    it('fails a variant bracket that holds a raw length or a colour', () => {
      expect(quoted('min-[640px]:flex')).toEqual(['640px'])
      expect(quoted('[&:not(#fff)]:flex')).toEqual(['#fff'])
    })

    it('reports an arbitrary value once, not again for the length or colour inside it', () => {
      expect(quoted('<div className="p-[13px] bg-[#fff]" />')).toEqual(['p-[13px]', 'bg-[#fff]'])
    })

    it.each([
      '[&>svg]:size-icon',
      'md:[&>svg]:size-icon',
      'data-[state=open]:bg-raised',
      'aria-[expanded=true]:bg-surface',
      'has-[>svg]:p-2',
      'group-data-[state=open]:rotate-180',
      "[&_svg:not([class*='size-'])]:size-4",
      '[&[data-state=open]>svg]:rotate-180',
      'bg-page/50',
      'see app/[slug]/page.tsx',
      'const first = items[0]',
      'const names: string[] = []',
      'const pair = [1, 2]',
      'type Map = { [key: string]: number }',
      'const x = a?.[0]',
      '[docs](/docs)',
    ])('passes %s', (line) => {
      expect(quoted(line)).toEqual([])
    })
  })

  describe('colour literals', () => {
    it.each([
      ['#fff', "color: '#fff'"],
      ['#FFFA', "color: '#FFFA'"],
      ['#c7005f', 'bg="#c7005f"'],
      ['#c7005fcc', 'color: #c7005fcc;'],
      ['rgb(', 'color: rgb(0 0 0)'],
      ['rgba(', 'color: rgba(0, 0, 0, 0.5)'],
      ['hsl(', 'color: hsl(10 20% 30%)'],
      ['hsla(', 'color: hsla(10, 20%, 30%, 1)'],
      ['hwb(', 'color: hwb(10 20% 30%)'],
      ['lab(', 'color: lab(50 40 30)'],
      ['lch(', 'color: lch(50 40 30)'],
      ['oklab(', 'color: oklab(0.5 0.1 0.1)'],
      ['oklch(', 'color: oklch(0.5 0.1 200)'],
      ['color(', 'color: color(display-p3 1 0 0)'],
    ])('fails %s', (text, line) => {
      expect(quoted(line)).toEqual([text])
    })

    it.each([
      '<a href="#faq">',
      '<a href="#add">',
      '<a href="#bad">',
      '<a href="#cafe">',
      "<a href='#cafe'>",
      '<a href={`#cafe`}>',
      '<main id="main">',
      "<a href={'#add'}>",
      '<a href={"#add"}>',
      "{ href: '#add' }",
      '[x](#add)',
      "background: url('#add')",
      '<a href="/docs#add">',
      'See /docs#bad for details',
      'background: url(#add)',
      'it&#039;s',
      'color: var(--brand-cyan)',
      'color: color-mix(in srgb, red, blue)',
      'const getColor = () => 1',
    ])('passes %s', (line) => {
      expect(quoted(line)).toEqual([])
    })
  })

  describe('raw lengths', () => {
    it.each([
      ['12px', "margin: '12px'"],
      ['-4px', 'margin: -4px'],
      ['0px', 'margin: 0px'],
      ['1.5rem', 'gap: 1.5rem'],
      ['.5rem', 'gap: .5rem'],
      ['1em', 'gap: 1em'],
      ['100vh', 'height: 100vh'],
      ['100vw', 'width: 100vw'],
      ['2vmin', 'width: 2vmin'],
      ['2vmax', 'width: 2vmax'],
      ['100dvh', 'height: 100dvh'],
      ['100svh', 'height: 100svh'],
      ['100lvh', 'height: 100lvh'],
      ['60ch', 'width: 60ch'],
      ['1ex', 'width: 1ex'],
      ['12pt', 'font-size: 12pt'],
      ['6pc', 'font-size: 6pc'],
      ['2cm', 'width: 2cm'],
      ['2mm', 'width: 2mm'],
      ['1in', 'width: 1in'],
      ['4q', 'width: 4q'],
      ['100dvw', 'width: 100dvw'],
      ['50cqw', 'width: 50cqw'],
      ['1lh', 'height: 1lh'],
      ['2rlh', 'height: 2rlh'],
    ])('fails %s', (text, line) => {
      expect(quoted(line)).toEqual([text])
    })

    it.each([
      'transition: 10ms',
      'const item = 1',
      'grid-template-columns: 1fr 1fr',
      'width: 100%',
      'margin: 0',
      '<h1 className="type-h1">',
      '<h2 className="type-h2">',
      'p-4',
      'space-24',
      'size-icon-lg',
      'h-control',
      'strokeWidth={1.5}',
      'z-50',
      'top-4',
      '<svg viewBox="0 0 16 16" />',
      'version 1.2.3',
    ])('passes %s', (line) => {
      expect(quoted(line)).toEqual([])
    })
  })

  describe('bare-number utilities', () => {
    it.each([
      'border-2',
      'border-t-2',
      'border-x-4',
      '-border-2',
      'md:border-2',
      'outline-4',
      'outline-offset-4',
      'ring-1',
      'ring-4',
      'ring-offset-2',
      'decoration-2',
      'underline-offset-4',
      'stroke-2',
      'p-px',
      'w-px',
      'gap-px',
      '-mt-px',
      'duration-300',
      'delay-150',
      'leading-6',
      'leading-tight',
      'text-xs',
      'text-sm',
      'text-base',
      'text-lg',
      'text-xl',
      'text-2xl',
      'text-9xl',
    ])('fails %s', (token) => {
      expect(quoted(`<div className="flex ${token} mx-auto" />`)).toEqual([token])
    })

    it.each([
      'outline-2',
      'outline-offset-2',
      '-outline-offset-2',
      'focus-visible:-outline-offset-2',
      'ring-2',
      'border-0',
      'ring-0',
      'outline-0',
      'delay-0',
      'border',
      'border-subtle',
      'border-strong',
      'border-b',
      'border-t',
      'duration-spring',
      'md:type-display',
      'type-h1',
      'text-muted',
      'text-primary',
    ])('passes %s', (token) => {
      expect(quoted(`<div className="flex ${token} mx-auto" />`)).toEqual([])
    })
  })

  it('formats a problem as path, line, what, quoted text and fix hint', () => {
    const files = [
      file(
        'apps/docs/src/app/page.tsx',
        '<div className="p-[13px]" style={{ color: \'#fff\', margin: \'12px\' }} />\n\n<p className="duration-300" />',
      ),
    ]

    expect(findAdHocValues(files)).toEqual([
      'apps/docs/src/app/page.tsx:1: arbitrary Tailwind value `p-[13px]`: use a token utility from design-system.css; add a missing value to the design system first',
      'apps/docs/src/app/page.tsx:1: colour literal `#fff`: use a colour token',
      'apps/docs/src/app/page.tsx:1: raw length `12px`: use a size or space token',
      'apps/docs/src/app/page.tsx:3: utility that skips the tokens `duration-300`: use `border`, `outline-2`, `outline-offset-2`, `ring-2`, a `duration-*` token, `type-*` or a size token',
    ])
  })

  it('sorts by path, then by line', () => {
    const files = [
      file('apps/docs/src/b.tsx', 'x\ny: 1px'),
      file('apps/docs/src/a.tsx', 'x\nx\ny: 2px'),
      file('apps/docs/src/a.tsx', 'y: 3px'),
    ]

    expect(findAdHocValues(files).map((problem) => problem.split(': ')[0])).toEqual([
      'apps/docs/src/a.tsx:1',
      'apps/docs/src/a.tsx:3',
      'apps/docs/src/b.tsx:2',
    ])
  })

  it('counts comments too', () => {
    expect(quoted('// gap: 4px')).toEqual(['4px'])
  })

  it('returns nothing for clean files', () => {
    const files = [file('apps/docs/src/app/page.tsx', '<main className="mx-auto max-w-container px-6 type-h1" />')]

    expect(findAdHocValues(files)).toEqual([])
  })
})

describe('readDocsSiteFiles', () => {
  const folders: string[] = []

  afterEach(() => {
    for (const folder of folders.splice(0)) {
      rmSync(folder, { recursive: true, force: true })
    }
  })

  /**
   * Writes the files, each a path from the repo root, under a temporary repo root and returns the root. Each file holds
   * the given content, or its own path.
   */
  const fixtureRoot = (paths: string[], content?: string) => {
    const folder = mkdtempSync(join(tmpdir(), 'docs-site-tokens-'))

    folders.push(folder)

    for (const path of paths) {
      const fullPath = join(folder, path)

      mkdirSync(dirname(fullPath), { recursive: true })
      writeFileSync(fullPath, content ?? `content of ${path}`)
    }

    return pathToFileURL(`${folder}/`)
  }

  it('reads the files that can hold a value, and leaves out tokens.css, the fonts and other extensions', () => {
    const root = fixtureRoot([
      'apps/docs/src/app/page.tsx',
      'apps/docs/src/app/[[...slug]]/page.tsx',
      'apps/docs/src/app/%5Fx/page.tsx',
      'apps/docs/src/app/data.json',
      'apps/docs/src/app/notes.mdx',
      'apps/docs/src/app/tokens.css',
      'packages/design-system/src/button/button.tsx',
      'packages/design-system/src/styles/design-system.css',
      'packages/design-system/src/styles/tokens.css',
      'packages/design-system/src/styles/fonts/fonts.css',
      'packages/design-system/src/styles/fonts/Inter.woff2',
      'packages/other/src/page.tsx',
    ])

    expect(
      readDocsSiteFiles(root)
        .map((docsFile) => docsFile.path)
        .sort(),
    ).toEqual([
      'apps/docs/src/app/%5Fx/page.tsx',
      'apps/docs/src/app/[[...slug]]/page.tsx',
      'apps/docs/src/app/notes.mdx',
      'apps/docs/src/app/page.tsx',
      'apps/docs/src/app/tokens.css',
      'packages/design-system/src/button/button.tsx',
      'packages/design-system/src/styles/design-system.css',
    ])
  })

  it('leaves out the landing pictures, and only them: they keep the values of the UI they depict', () => {
    const root = fixtureRoot(
      [
        'apps/docs/src/landing/pictures/pull-request.tsx',
        'apps/docs/src/landing/hero.tsx',
        'apps/docs/src/app/pictures/page.tsx',
      ],
      "<div style={{ color: '#fff', margin: '12px' }} />",
    )

    expect(findAdHocValues(readDocsSiteFiles(root))).toEqual([
      'apps/docs/src/app/pictures/page.tsx:1: colour literal `#fff`: use a colour token',
      'apps/docs/src/app/pictures/page.tsx:1: raw length `12px`: use a size or space token',
      'apps/docs/src/landing/hero.tsx:1: colour literal `#fff`: use a colour token',
      'apps/docs/src/landing/hero.tsx:1: raw length `12px`: use a size or space token',
    ])
  })

  it('reads the docs site sources with forward-slash paths from the repo root', () => {
    const paths = readDocsSiteFiles(repoRoot).map((docsFile) => docsFile.path)

    expect(paths).toContain('apps/docs/src/app/page.tsx')
    expect(paths).toContain('apps/docs/src/app/site.css')
    expect(paths).toContain('packages/design-system/src/styles/design-system.css')
    expect(
      paths.every(
        (path) =>
          (path.startsWith('apps/docs/src/') || path.startsWith('packages/design-system/src/')) && !path.includes('\\'),
      ),
    ).toBe(true)
  })

  it('finds no arbitrary Tailwind values, colour literals or raw lengths in the docs site', () => {
    expect(findAdHocValues(readDocsSiteFiles(repoRoot))).toEqual([])
  })
})
