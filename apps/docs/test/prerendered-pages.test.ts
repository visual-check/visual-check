import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { siteDescription, siteName, siteTitle, siteUrl } from '@/site-metadata/site/site'

// Reads what `next build` prerendered and checks each page's head and landmarks. A new page adds its row to `pages`
// (DESIGN.md › Pages).

interface PageExpectation {
  /**
   * The page's path on the site.
   */
  path: string
  /**
   * Its prerendered HTML, in `.next/server/app/`.
   */
  file: string
  /**
   * Its whole `<title>`.
   */
  title: string
  /**
   * Its meta description.
   */
  description: string
  /**
   * Its canonical address, or `null` for the 404 page, which shows at any address.
   */
  canonical: string | null
  /**
   * Whether search engines may index it on the live site. Such a page is in the sitemap.
   */
  indexed: boolean
  /**
   * The `@type` of each JSON-LD block, in page order.
   */
  jsonLdTypes: string[]
  /**
   * The element with `id="main"`, the skip link's target: the page's `<main>`, or on a docs page the article inside
   * Fumadocs' `<main>`, which also holds the page's header bar.
   */
  skipTarget: 'main' | 'article'
}

const pages: PageExpectation[] = [
  {
    path: '/',
    file: 'index.html',
    title: siteTitle,
    description: siteDescription,
    // Next writes the home page's address without the trailing slash.
    canonical: siteUrl,
    indexed: true,
    jsonLdTypes: ['FAQPage', 'WebSite', 'SoftwareApplication'],
    skipTarget: 'main',
  },
  {
    path: '/docs',
    file: 'docs.html',
    title: `Docs · ${siteName}`,
    description: 'Set up and use visual-check, visual regression testing for Storybook.',
    canonical: `${siteUrl}/docs`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/getting-started',
    file: 'docs/getting-started.html',
    title: `Getting started · ${siteName}`,
    description: 'Set up visual-check in one command, write the first baselines, then check every Storybook story.',
    canonical: `${siteUrl}/docs/getting-started`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/404',
    file: '_not-found.html',
    title: `Page not found · ${siteName}`,
    description: siteDescription,
    canonical: null,
    indexed: false,
    jsonLdTypes: [],
    skipTarget: 'main',
  },
]

// HTML files Next writes for itself, not pages of the site.
const nextInternals = ['_global-error.html']

const build = new URL('../.next/', import.meta.url)

function readBuilt(path: string): string {
  const file = new URL(path, build)

  if (!existsSync(file)) {
    throw new Error(`${file.pathname} is missing: run \`next build\` first`)
  }

  return readFileSync(file, 'utf8')
}

const entities: Record<string, string> = { '&amp;': '&', '&quot;': '"', '&#x27;': "'", '&lt;': '<', '&gt;': '>' }

function decodeEntities(text: string): string {
  return text.replace(/&(?:amp|quot|#x27|lt|gt);/g, (entity) => entities[entity] ?? entity)
}

/**
 * A start tag's attributes, in any order. An attribute without a value is `''`.
 */
function attributesOf(attributeText: string): Record<string, string> {
  return Object.fromEntries(
    [...attributeText.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, key = '', value = '']) => [
      key,
      decodeEntities(value),
    ]),
  )
}

/**
 * Every `<name …>` start tag in the HTML, as its attributes.
 */
function tags(html: string, name: string): Record<string, string>[] {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'g'))].map(([, attributes = '']) =>
    attributesOf(attributes),
  )
}

/**
 * Every `<name …>…</name>` element in the HTML: its attributes and its inner HTML, as written.
 */
function elements(html: string, name: string): { attributes: Record<string, string>; inner: string }[] {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>([\\s\\S]*?)</${name}>`, 'g'))].map(
    ([, attributes = '', inner = '']) => ({ attributes: attributesOf(attributes), inner }),
  )
}

/**
 * The `content` of each `<meta>` whose `name` or `property` is the given one.
 */
function metaContents(head: string, name: string): string[] {
  return tags(head, 'meta')
    .filter((meta) => meta.name === name || meta.property === name)
    .map((meta) => meta.content ?? '')
}

/**
 * The `href` of each `<link>` with the given `rel` (and `as`, when given).
 */
function linkHrefs(head: string, rel: string, as?: string): string[] {
  return tags(head, 'link')
    .filter((link) => link.rel === rel && (as === undefined || link.as === as))
    .map((link) => link.href ?? '')
}

/**
 * The site path of every font a stylesheet loads, each `url()` resolved against the stylesheet's own address.
 */
function stylesheetFonts(stylesheetPath: string): string[] {
  const css = readBuilt(stylesheetPath.replace(/^\/_next\//, ''))
  const stylesheetUrl = new URL(stylesheetPath, siteUrl)

  return [...css.matchAll(/url\(\s*["']?([^"')]+\.woff2)["']?\s*\)/g)].map(
    ([, url = '']) => new URL(url, stylesheetUrl).pathname,
  )
}

const withoutQuery = (url: string) => url.split('?')[0]

/**
 * A built asset's text, from its site path such as `/_next/static/chunks/a.js?dpl=1`.
 */
function readAsset(path: string): string {
  return readBuilt(path.replace(/^\/_next\//, '').replace(/\?.*$/, ''))
}

/**
 * The site path of every script the HTML loads.
 */
function scriptSources(html: string): string[] {
  return tags(html, 'script')
    .map((script) => script.src ?? '')
    .filter((src) => src !== '')
}

/**
 * An element's text: its inner HTML without tags and React's text separators, entities decoded.
 */
function textOf(innerHtml: string): string {
  return decodeEntities(innerHtml.replace(/<!--[\s\S]*?-->|<[^>]+>/g, '')).trim()
}

it('has a row in the table for every page the build prerendered', () => {
  const html = readdirSync(fileURLToPath(new URL('server/app/', build)), { recursive: true, encoding: 'utf8' })
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => path.endsWith('.html') && !nextInternals.includes(path))

  expect(html.sort()).toEqual(pages.map((page) => page.file).sort())
})

it('gives each indexed page its own description, short enough for search results to show whole', () => {
  const descriptions = pages.filter((page) => page.indexed).map((page) => page.description)

  expect(new Set(descriptions).size).toBe(descriptions.length)
  expect(descriptions.filter((description) => description.length > 155)).toEqual([])
})

describe.each(pages)('the prerendered $path page', (page) => {
  const html = readBuilt(`server/app/${page.file}`)
  const head = /<head>([\s\S]*)<\/head>/.exec(html)?.[1] ?? ''

  it('is in British English', () => {
    expect(tags(html, 'html')[0]?.lang).toBe('en-GB')
  })

  it('has one h1', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it('has one main landmark, and a skip link to its content', () => {
    expect(tags(html, 'a').some((link) => link.href === '#main')).toBe(true)
    expect(tags(html, 'main')).toHaveLength(1)
    expect(html.match(/\sid="main"/g)).toHaveLength(1)
    expect(tags(html, page.skipTarget).some((element) => element.id === 'main')).toBe(true)
  })

  it('has its title and description', () => {
    expect(elements(head, 'title').map((title) => decodeEntities(title.inner))).toEqual([page.title])
    expect(metaContents(head, 'description')).toEqual([page.description])
  })

  it('names its canonical address', () => {
    expect(linkHrefs(head, 'canonical')).toEqual(page.canonical === null ? [] : [page.canonical])
  })

  // A page that sets its own `openGraph` or `twitter` drops the layout's, image included.
  it('has its Open Graph and Twitter card, with the image at an absolute URL', () => {
    expect(metaContents(head, 'og:title')).toEqual([page.title])
    expect(metaContents(head, 'og:image').map(withoutQuery)).toEqual([`${siteUrl}/opengraph-image`])
    expect(metaContents(head, 'twitter:card')).toEqual(['summary_large_image'])
    expect(metaContents(head, 'twitter:image').map(withoutQuery)).toEqual([`${siteUrl}/opengraph-image`])
  })

  // Builds for tests are never Vercel's production deploy, so no page may be indexed.
  it('keeps search engines out of a build that is not the live site', () => {
    const robots = metaContents(head, 'robots')

    expect(robots).not.toHaveLength(0)
    expect(robots.every((content) => content.includes('noindex'))).toBe(true)
  })

  it('preloads only fonts its stylesheets load, at the same URLs', () => {
    const preloads = linkHrefs(head, 'preload', 'font')
    const fonts = linkHrefs(head, 'stylesheet').flatMap(stylesheetFonts)

    expect(preloads).not.toHaveLength(0)
    expect(fonts).toEqual(expect.arrayContaining(preloads))
  })

  it('has valid JSON-LD of the expected types', () => {
    const blocks = elements(html, 'script')
      .filter((script) => script.attributes.type === 'application/ld+json')
      .map((script) => JSON.parse(script.inner) as { '@type'?: string })

    expect(blocks.map((block) => block['@type'])).toEqual(page.jsonLdTypes)
  })
})

describe('the prerendered home page', () => {
  const html = readBuilt('server/app/index.html')

  // The phrase people search for is in the title, the description and the sentence under the h1.
  it('has the headline as its h1, and says what visual-check is in the paragraph right after it', () => {
    const lead = /<\/h1>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1]

    expect(elements(html, 'h1').map((heading) => textOf(heading.inner))).toEqual(['Proof every story before it ships.'])
    expect(textOf(lead ?? '')).toBe('visual-check is free, open-source visual regression testing for Storybook.')
  })

  // Production deploys only from release commits, so the example output names the CLI on npm.
  it("prints the CLI's own version in the hero's example output", () => {
    const cli = JSON.parse(readFileSync(new URL('../../../packages/cli/package.json', import.meta.url), 'utf8')) as {
      version: string
    }

    expect(textOf(html)).toContain(`visual-check ${cli.version} · test · 82 snapshots · 11 workers`)
  })

  it("counts every snapshot the change moved under the problem section's two stories", () => {
    expect(textOf(html)).toContain('so 8 snapshots changed in all.')
  })

  it("links the hero's real CI run to the run that checked our own Storybooks", () => {
    const link = elements(html, 'a').find((anchor) => textOf(anchor.inner) === 'See a real CI run')

    expect(link?.attributes.href).toBe('https://github.com/visual-check/visual-check/actions/runs/46734004021')
  })

  it('has the sections the header links to, and the install command it watches', () => {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id = '']) => id)
    const install = elements(html, 'figure').find((figure) => figure.attributes.id === 'install')

    expect(ids).toEqual(expect.arrayContaining(['problem', 'how-it-works', 'compare', 'agent', 'faq', 'install']))
    expect(textOf(install?.inner ?? '')).toContain('npx @visual-check/cli init')
  })

  it('ends with the coding agent, the comparison, the FAQ, the last call and the footer, which names the licence', () => {
    const sections = [...html.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map(([, id = '']) => id)
    const footer = elements(html, 'footer')

    expect(sections.slice(-4)).toEqual(['agent', 'compare', 'faq', 'try-it'])
    expect(html.indexOf('<footer')).toBeGreaterThan(html.indexOf('id="try-it"'))
    expect(footer.map((element) => textOf(element.inner))).toEqual([
      expect.stringContaining('visual-check is open source under the MIT licence.'),
    ])
  })

  // Until the script shows it, the bar is out of the keyboard's and screen readers' way.
  it('renders the header bar hidden', () => {
    const bar = tags(html, 'div').find((div) => 'data-header-bar' in div)

    expect(bar).toMatchObject({ inert: '', 'aria-hidden': 'true' })
  })

  // The docs' Fumadocs UI is heavy: the landing page loads none of it, by name or in its scripts.
  it('loads no Fumadocs code', () => {
    const scripts = scriptSources(html)
    const assets = [...scripts, ...tags(html, 'link').map((link) => link.href ?? '')]

    expect(assets.filter((asset) => /fumadocs/i.test(asset))).toEqual([])
    expect(scripts.filter((src) => /fumadocs/i.test(readAsset(src)))).toEqual([])
  })
})

describe('the prerendered docs pages', () => {
  const home = readBuilt('server/app/index.html')
  const docs = readBuilt('server/app/docs.html')

  it("load Fumadocs' code, which the home page doesn't", () => {
    const fumadocsScripts = scriptSources(docs).filter((src) => /fumadocs/i.test(readAsset(src)))

    expect(fumadocsScripts).not.toHaveLength(0)
    expect(scriptSources(home).filter((src) => fumadocsScripts.includes(src))).toEqual([])
  })

  it("load fumadocs.css, which the home page doesn't", () => {
    const fumadocsStylesheets = linkHrefs(docs, 'stylesheet').filter((href) =>
      readAsset(href).includes('--color-fd-background'),
    )

    expect(fumadocsStylesheets).toHaveLength(1)
    expect(linkHrefs(home, 'stylesheet').filter((href) => fumadocsStylesheets.includes(href))).toEqual([])
  })
})

describe('the sitemap', () => {
  it("lists the canonical address of every page search engines may index, and no other's", () => {
    const sitemap = readBuilt('server/app/sitemap.xml.body')
    const addresses = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, address = '']) => new URL(address).href)
    const canonicals = pages
      .filter((page) => page.indexed)
      .map((page) => (page.canonical === null ? null : new URL(page.canonical).href))

    // In any order: the docs pages come in the order Fumadocs reads their files.
    expect(addresses.sort()).toEqual(canonicals.sort())
  })
})

describe('robots.txt', () => {
  // A crawler that may not fetch a page never sees its noindex.
  it('lets crawlers fetch every page of a build that is not the live site, and names no sitemap', () => {
    const robots = readBuilt('server/app/robots.txt.body')

    expect(robots).toMatch(/User-Agent: \*\nAllow: \/\n/)
    expect(robots).not.toMatch(/Disallow|Sitemap/)
  })
})
