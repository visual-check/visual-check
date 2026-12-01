import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Compared } from './compared'

const markup = renderToStaticMarkup(<Compared />)

/**
 * The text of every element with the given tag, tags inside it removed.
 */
function textsOf(tag: string, html = markup): string[] {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map(([, inner = '']) =>
    inner.replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'"),
  )
}

/**
 * The sources disclosure's links under a tool's name, each as its text and anything after it, such as a later date.
 */
function sourcesOf(tool: string): string[] {
  const sources = /<details\b[\s\S]*<\/details>/.exec(markup)?.[0] ?? ''
  const group = new RegExp(`<dt[^>]*>${tool}</dt><dd>([\\s\\S]*?)</dd>`).exec(sources)?.[1] ?? ''

  return textsOf('li', group)
}

describe('the comparison', () => {
  it('has a panel for each tool, in tab order, the first one shown', () => {
    const panels = [...markup.matchAll(/<div role="tabpanel" id="([^"]+)"[^>]*>/g)]

    expect(panels.map(([, id]) => id)).toEqual([
      'compare-chromatic',
      'compare-percy',
      'compare-argos',
      'compare-lost-pixel',
      'compare-loki',
      'compare-playwright-vitest',
    ])
    expect(panels.map(([tag = '']) => tag.includes(' hidden'))).toEqual([false, true, true, true, true, true])
  })

  it('tells how to move from the tools that have stopped, with the init command, and when to choose the others', () => {
    expect(textsOf('h4')).toEqual(
      expect.arrayContaining([
        'Choose Chromatic if…',
        'Choose Percy if…',
        'Choose Argos if…',
        'Moving from Lost Pixel',
        'Moving from Loki',
        'Choose Playwright or Vitest if…',
      ]),
    )
    expect(markup.match(/npx @visual-check\/cli init/g)).toHaveLength(2)
  })

  it('dates its facts once, under the lead', () => {
    expect(textsOf('p')).toContain('The prices and facts in this section are as of 30 November 2026.')
    expect(markup.match(/30 November 2026/g)).toHaveLength(1)
  })

  it("puts the summary under its own heading, visual-check's column first, then the tools it is compared with", () => {
    const summary = markup.slice(markup.lastIndexOf('<table'))

    expect(textsOf('h3')).toContain('At a glance')
    expect(textsOf('th', summary).slice(0, 5)).toEqual([
      'visual-check',
      'Chromatic',
      'Percy',
      'Argos',
      'Playwright / Vitest',
    ])
  })

  it("gives each tool's panel the summary of visual-check beside that tool alone, and none to the tools that stopped", () => {
    const panels = markup.slice(0, markup.lastIndexOf('<table')).split('<div role="tabpanel"').slice(1)
    const headers = Object.fromEntries(
      panels.map((html) => [/id="([^"]+)"/.exec(html)?.[1], textsOf('th', html).slice(0, 2)]),
    )

    expect(headers).toEqual({
      'compare-chromatic': ['visual-check', 'Chromatic'],
      'compare-percy': ['visual-check', 'Percy'],
      'compare-argos': ['visual-check', 'Argos'],
      'compare-lost-pixel': [],
      'compare-loki': [],
      'compare-playwright-vitest': ['visual-check', 'Playwright / Vitest'],
    })
  })

  it("gives Chromatic's allowance in the billed snapshots it counts", () => {
    expect(markup).toContain('5,000 billed snapshots a month free, then $179 a month for 35,000')
  })

  it('writes every yes and no with its glyph', () => {
    const cells = [...textsOf('td'), ...textsOf('dd')].filter((cell) => /^(?:✓ |✕ )?(?:Yes|No|Not)\b/.test(cell))

    expect(cells.length).toBeGreaterThan(0)
    expect(cells.filter((cell) => !/^(?:✓ Yes|✕ No|✕ Not by default)\b/.test(cell))).toEqual([])
  })

  it("never lets a line break visual-check's name at its hyphen", () => {
    const text = markup
      .replaceAll('<span class="whitespace-nowrap">visual-check</span>', '')
      .replace(/<[^>]*>/g, '')
      .replaceAll('@visual-check/cli', '')

    expect(text).not.toContain('visual-check')
  })

  it("lists each tool's sources under its name, and says when a page was read after the check date", () => {
    expect(sourcesOf('Argos')).toEqual([
      'Pricing',
      'Overview',
      'Storybook quickstart, checked on 1 December 2026',
      'Vitest quickstart',
      'Moving from Percy',
      'Reviewing a build',
      'Repository',
    ])
    expect(sourcesOf('Lost Pixel')).toEqual(['The sunset announcement', 'Repository', 'Releases'])
  })

  it('links the pages as web pages', () => {
    const links = [...markup.matchAll(/<a href="([^"]+)"/g)].map(([, href = '']) => href)

    expect(links.length).toBeGreaterThan(30)
    expect(links.filter((href) => !href.startsWith('https://') || href.endsWith('.md'))).toEqual([])
  })

  it("says visual-check isn't affiliated with the tools it names", () => {
    expect(textsOf('p')).toContain(
      'Product names belong to their owners. visual-check isn’t affiliated with any of them.',
    )
  })
})
