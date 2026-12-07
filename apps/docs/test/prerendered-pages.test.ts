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
    path: '/privacy',
    file: 'privacy.html',
    title: `Privacy · ${siteName}`,
    description:
      'What PostHog records on this site before you choose, after you accept and after you decline, where it goes, and how to change your choice.',
    canonical: `${siteUrl}/privacy`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'main',
  },
  {
    path: '/docs/getting-started',
    file: 'docs/getting-started.html',
    title: `Getting started · ${siteName}`,
    description:
      'Set up visual-check in one command, write the first baselines, then check every story in your Storybook.',
    canonical: `${siteUrl}/docs/getting-started`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/config',
    file: 'docs/config.html',
    title: `Config · ${siteName}`,
    description:
      'What each key in visual-check.config.ts does and its default, and how to give a key a different value in CI.',
    canonical: `${siteUrl}/docs/config`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/modes',
    file: 'docs/modes.html',
    title: `Modes · ${siteName}`,
    description:
      "Capture a story again on a phone's screen or in a dark theme. Declare modes once per Storybook, then list the modes each story is captured in.",
    canonical: `${siteUrl}/docs/modes`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/full-page-and-element',
    file: 'docs/full-page-and-element.html',
    title: `Full page and element · ${siteName}`,
    description:
      "When to capture a story's full page or one element, what each includes, how the viewport grows to the page, and what happens to portaled content.",
    canonical: `${siteUrl}/docs/full-page-and-element`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/overview',
    file: 'docs/overview.html',
    title: `Overview · ${siteName}`,
    description:
      'What happens in one visual-check run, from the stories it picks to the report it writes, with a link to the page that explains each part.',
    canonical: `${siteUrl}/docs/overview`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/affected-stories',
    file: 'docs/affected-stories.html',
    title: `Affected stories · ${siteName}`,
    description:
      "How a run picks the stories your changes can affect, why a preview that imports a library's barrel selects every story, and how to narrow or widen it.",
    canonical: `${siteUrl}/docs/affected-stories`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/tolerance',
    file: 'docs/tolerance.html',
    title: `Tolerance · ${siteName}`,
    description: 'How tolerance decides whether a snapshot passes, and the measurements behind its defaults.',
    canonical: `${siteUrl}/docs/tolerance`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/grid-stories',
    file: 'docs/grid-stories.html',
    title: `Grid stories · ${siteName}`,
    description:
      'Render one component in every combination of its props, with captions and forced states such as hover, in a single snapshot.',
    canonical: `${siteUrl}/docs/grid-stories`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/animations',
    file: 'docs/animations.html',
    title: `Animations · ${siteName}`,
    description:
      "How a snapshot shows animations, transitions, videos and GIFs, and what to do about motion visual-check can't bring to an end.",
    canonical: `${siteUrl}/docs/animations`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/wait-hook',
    file: 'docs/wait-hook.html',
    title: `The wait hook · ${siteName}`,
    description:
      'Wait for content that arrives after a story is ready, such as data from a mocked request, before visual-check captures it.',
    canonical: `${siteUrl}/docs/wait-hook`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/chromatic',
    file: 'docs/chromatic.html',
    title: `Coming from Chromatic · ${siteName}`,
    description:
      "Carry the decisions in your stories' Chromatic parameters over to visual-check's options, from disabled stories and delays to modes and tolerance.",
    canonical: `${siteUrl}/docs/chromatic`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/lost-pixel',
    file: 'docs/lost-pixel.html',
    title: `Coming from Lost Pixel · ${siteName}`,
    description:
      'Carry the decisions in your Lost Pixel config and story parameters over to visual-check, from disabled stories and breakpoints to waits and masks.',
    canonical: `${siteUrl}/docs/lost-pixel`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/loki',
    file: 'docs/loki.html',
    title: `Coming from Loki · ${siteName}`,
    description:
      "Carry the decisions in your Loki config and story parameters over to visual-check's options, from configurations and skipped stories to async stories.",
    canonical: `${siteUrl}/docs/loki`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/addon-vitest',
    file: 'docs/addon-vitest.html',
    title: `Coming from addon-vitest · ${siteName}`,
    description:
      "Run your Vitest setup file's test-only setup in preview for visual-check, give queries more time, and leave out plays that only Vitest can run.",
    canonical: `${siteUrl}/docs/addon-vitest`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/remote-content',
    file: 'docs/remote-content.html',
    title: `Remote content · ${siteName}`,
    description:
      'Why an image from a CDN can differ between your machine and CI, and how to fix it by serving it from Storybook, mocking it or masking it.',
    canonical: `${siteUrl}/docs/remote-content`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/flaky-snapshots',
    file: 'docs/flaky-snapshots.html',
    title: `Flaky snapshots · ${siteName}`,
    description:
      'What makes a snapshot flaky, where visual-check lists flaky snapshots, and how the retries setting works.',
    canonical: `${siteUrl}/docs/flaky-snapshots`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/broken-stories',
    file: 'docs/broken-stories.html',
    title: `Broken stories · ${siteName}`,
    description: "Why visual-check can't capture a story, what each reason in the report means, and how to fix it.",
    canonical: `${siteUrl}/docs/broken-stories`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/baselines',
    file: 'docs/baselines.html',
    title: `Baselines · ${siteName}`,
    description:
      "Where baselines live, who writes them and how to review them, what to do on a bot's pull request, and how long file names are shortened.",
    canonical: `${siteUrl}/docs/baselines`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/browser',
    file: 'docs/browser.html',
    title: `Browser · ${siteName}`,
    description:
      'Which Chromium build visual-check renders with, how to take a browser bump, how to build a custom image, and how to run the browser without Docker.',
    canonical: `${siteUrl}/docs/browser`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/platforms-and-docker',
    file: 'docs/platforms-and-docker.html',
    title: `Platforms and Docker · ${siteName}`,
    description:
      'Where visual-check runs its browser, how to get the same pixels on every machine, and which Docker runtimes work on macOS, Windows and Linux.',
    canonical: `${siteUrl}/docs/platforms-and-docker`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/ci',
    file: 'docs/ci.html',
    title: `CI · ${siteName}`,
    description:
      'How to run visual-check in GitHub Actions, serve Storybook for it, split the stories across shards and get from a failed check to its report.',
    canonical: `${siteUrl}/docs/ci`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/security',
    file: 'docs/security.html',
    title: `Security · ${siteName}`,
    description:
      'What visual-check trusts, where its browser runs, and what keeps a page inside the browser in each case.',
    canonical: `${siteUrl}/docs/security`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/storybook-addon',
    file: 'docs/storybook-addon.html',
    title: `Storybook addon · ${siteName}`,
    description:
      "Check the story you're looking at against its baselines, or rewrite them, from a panel in Storybook, and what that panel shows in a static build.",
    canonical: `${siteUrl}/docs/storybook-addon`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/agent-skill',
    file: 'docs/agent-skill.html',
    title: `Agent skill · ${siteName}`,
    description:
      'What init writes for the agent skill, how it refreshes after you upgrade visual-check, and how to let your coding agent run it without asking.',
    canonical: `${siteUrl}/docs/agent-skill`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/story-options',
    file: 'docs/story-options.html',
    title: `Story options · ${siteName}`,
    description:
      'Every option the visualCheck(...) helper takes, its default and how levels merge, and how disable leaves a story out of the check.',
    canonical: `${siteUrl}/docs/story-options`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/supported-storybooks',
    file: 'docs/supported-storybooks.html',
    title: `Supported Storybooks · ${siteName}`,
    description:
      'Which Storybook versions visual-check supports and when one is dropped, the test-path warning, the accessibility addon, and .test() entries.',
    canonical: `${siteUrl}/docs/supported-storybooks`,
    indexed: true,
    jsonLdTypes: [],
    skipTarget: 'article',
  },
  {
    path: '/docs/json-reference',
    file: 'docs/json-reference.html',
    title: `JSON reference · ${siteName}`,
    description:
      "Every field of the JSON report that test and update write, the values of status, reason and kind, what each path is relative to, and how it's versioned.",
    canonical: `${siteUrl}/docs/json-reference`,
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

interface SidebarGroup {
  /**
   * The group's heading, a separator in its tab's `meta.json`, or `null` for the pages before the tab's first heading.
   */
  heading: string | null
  /**
   * The paths of the group's pages, in sidebar order.
   */
  pages: string[]
}

interface SidebarTab {
  /**
   * The tab's title, its root folder's `title`.
   */
  title: string
  /**
   * The tab's groups, in sidebar order.
   */
  groups: SidebarGroup[]
}

// The docs sidebar, as content/docs/(guides)/meta.json and content/docs/(reference)/meta.json list it. A new docs page
// takes its place here as well as its row in `pages` (DESIGN.md › Docs pages).
const sidebar: SidebarTab[] = [
  {
    title: 'Guides',
    groups: [
      { heading: null, pages: ['/docs/getting-started'] },
      {
        heading: 'How it works',
        pages: [
          '/docs/overview',
          '/docs/affected-stories',
          '/docs/baselines',
          '/docs/tolerance',
          '/docs/platforms-and-docker',
        ],
      },
      {
        heading: 'Write stories',
        pages: [
          '/docs/modes',
          '/docs/full-page-and-element',
          '/docs/grid-stories',
          '/docs/animations',
          '/docs/wait-hook',
          '/docs/chromatic',
          '/docs/lost-pixel',
          '/docs/loki',
          '/docs/addon-vitest',
        ],
      },
      {
        heading: 'Keep snapshots stable',
        pages: ['/docs/remote-content', '/docs/flaky-snapshots', '/docs/broken-stories'],
      },
      { heading: 'Run in CI', pages: ['/docs/ci'] },
      { heading: 'Tools', pages: ['/docs/storybook-addon', '/docs/agent-skill'] },
    ],
  },
  {
    title: 'Reference',
    groups: [
      {
        heading: null,
        pages: [
          '/docs/config',
          '/docs/story-options',
          '/docs/json-reference',
          '/docs/supported-storybooks',
          '/docs/browser',
          '/docs/security',
        ],
      },
    ],
  },
]

/**
 * A tab's pages, in sidebar order.
 */
function pagesOfTab(tab: SidebarTab): string[] {
  return tab.groups.flatMap((group) => group.pages)
}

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

/**
 * Fumadocs' own skip link, to `#nd-page`, the article's default id, which the docs page replaces with `main`.
 * fumadocs.css hides it, so the page's one skip link is the site's.
 */
const hiddenLinks = ['#nd-page']

interface SameSiteLink {
  /**
   * The `href` as written.
   */
  href: string
  /**
   * The address it resolves to from the page, or `null` when it isn't a valid URL, so its site is unknown.
   */
  url: URL | null
}

/**
 * Every link on a page that may lead to the site itself: those with an `href`, except `hiddenLinks` and links to other
 * origins, such as other sites and `mailto:`.
 */
function sameSiteLinksOf(path: string, html: string): SameSiteLink[] {
  const pageUrl = new URL(path, siteUrl)
  const origin = new URL(siteUrl).origin

  return tags(html, 'a').flatMap(({ href }): SameSiteLink[] => {
    if (href === undefined || hiddenLinks.includes(href)) {
      return []
    }

    if (!URL.canParse(href, pageUrl)) {
      return [{ href, url: null }]
    }

    const url = new URL(href, pageUrl)

    return url.origin === origin ? [{ href, url }] : []
  })
}

/**
 * The fragment's id, or `null` when it has a malformed escape.
 */
function fragmentIdOf(url: URL): string | null {
  try {
    return decodeURIComponent(url.hash.slice(1))
  } catch {
    return null
  }
}

/**
 * Every link on a page that isn't a valid URL, ends in a slash, leads to no page in `pages`, or to an anchor its target
 * page doesn't have, each as one line naming the page, the `href` as written and why. Links to other sites aren't
 * fetched.
 */
function brokenLinksOf(path: string, html: string): string[] {
  return sameSiteLinksOf(path, html).flatMap(({ href, url }) => {
    if (url === null) {
      return [`${path}: ${href} is not a valid URL`]
    }

    if (url.pathname !== '/' && url.pathname.endsWith('/')) {
      return [`${path}: ${href} ends in a slash`]
    }

    const target = pages.find((row) => row.path === url.pathname)

    if (target === undefined) {
      return [`${path}: ${href} leads to no page`]
    }

    if (!href.includes('#')) {
      return []
    }

    const id = fragmentIdOf(url)

    if (id === null) {
      return [`${path}: ${href} is not a valid URL`]
    }

    if (id === '') {
      return [`${path}: ${href} has an empty fragment`]
    }

    const ids = [...readBuilt(`server/app/${target.file}`).matchAll(/\sid="([^"]*)"/g)].map(([, value = '']) =>
      decodeEntities(value),
    )

    return ids.includes(id) ? [] : [`${path}: ${href} has no element with id "${id}"`]
  })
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

  // The consent island shows the bar and the "Cookie settings" buttons only once PostHog runs, through <html>'s marks.
  it('has the consent bar and the cookie settings hidden until PostHog runs', () => {
    const root = tags(html, 'html')[0] ?? {}
    const bars = tags(html, 'section').filter((section) => section.id === 'consent-bar')
    const openers = tags(html, 'button').filter((button) => 'data-cookie-settings-opener' in button)

    expect(root).not.toHaveProperty('data-analytics')
    expect(root).not.toHaveProperty('data-consent-pending')
    expect(bars).toHaveLength(1)
    expect(bars[0]?.class?.split(' ')).toContain('not-in-data-consent-pending:hidden')
    expect(openers.every((button) => button.class?.split(' ').includes('not-in-data-analytics:hidden'))).toBe(true)
    expect(tags(html, 'dialog').filter((dialog) => dialog.id === 'cookie-settings')).toEqual([
      expect.not.objectContaining({ open: expect.anything() }),
    ])
  })

  // "Was this page helpful?" ends every docs page, and shows only once PostHog runs, since the answers need it.
  it('asks whether a docs page helped, hidden until PostHog runs', () => {
    const feedback = tags(html, 'section').filter((section) => section['aria-label'] === 'Page feedback')

    if (page.skipTarget !== 'article') {
      expect(feedback).toEqual([])

      return
    }

    expect(feedback).toHaveLength(1)
    expect(feedback[0]?.class?.split(' ')).toContain('not-in-data-analytics:hidden')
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

  // The phrase people search for is in the sentence under the h1, as in the title and the description. The wording
  // itself is the visual tests' to check.
  it('says what visual-check is in the paragraph right after its h1', () => {
    const lead = /<\/h1>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1]

    expect(textOf(lead ?? '')).toContain('visual regression testing')
  })

  // Only a release changes the CLI's version, so the example output names a version on npm.
  it("prints the CLI's own version in the hero's example output", () => {
    const cli = JSON.parse(readFileSync(new URL('../../../packages/cli/package.json', import.meta.url), 'utf8')) as {
      version: string
    }

    expect(textOf(html)).toContain(`visual-check ${cli.version} · test · 82 snapshots · 11 workers`)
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
    expect(footer.map((element) => textOf(element.inner))).toEqual([expect.stringContaining('MIT')])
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
  const docs = readBuilt('server/app/docs/getting-started.html')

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

describe('the docs sidebar', () => {
  const docsPages = pages.filter((page) => page.path.startsWith('/docs')).map((page) => page.path)

  it('puts every docs page in exactly one tab', () => {
    const listed = sidebar.flatMap(pagesOfTab)

    expect(new Set(listed).size).toBe(listed.length)
    expect([...listed].sort()).toEqual([...docsPages].sort())
  })

  /**
   * The inner HTML of the page's desktop sidebar, `#nd-sidebar`.
   */
  function sidebarOf(html: string): string {
    return /<aside\b[^>]*\sid="nd-sidebar"[^>]*>([\s\S]*?)<\/aside>/.exec(html)?.[1] ?? ''
  }

  /**
   * The sidebar's group headings and page links, in document order: each separator's text, and each page-tree link's
   * `href`. The tabs and the site links have no `data-active`, so they aren't in it.
   */
  function sidebarEntriesOf(html: string): string[] {
    return [...sidebarOf(html).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>|<a\b([^>]*)>/g)].flatMap(
      ([, heading, linkAttributes]) => {
        if (heading !== undefined) {
          return [textOf(heading)]
        }

        const attributes = attributesOf(linkAttributes ?? '')

        return 'data-active' in attributes ? [attributes.href ?? ''] : []
      },
    )
  }

  it.each([
    { path: '/docs/modes', file: 'docs/modes.html', tab: 'Guides' },
    { path: '/docs/config', file: 'docs/config.html', tab: 'Reference' },
  ])("shows only its tab's groups and pages, in order, on $path", ({ file, tab: title }) => {
    const tab = sidebar.find((entry) => entry.title === title)
    const others = sidebar.filter((entry) => entry !== tab).flatMap(pagesOfTab)
    const expected = (tab?.groups ?? []).flatMap((group) =>
      group.heading === null ? group.pages : [group.heading, ...group.pages],
    )
    const entries = sidebarEntriesOf(readBuilt(`server/app/${file}`))

    expect(entries).toEqual(expected)
    expect(entries.filter((entry) => others.includes(entry))).toEqual([])
  })

  it.each([
    { path: '/docs/modes', file: 'docs/modes.html', tab: 'Guides' },
    { path: '/docs/config', file: 'docs/config.html', tab: 'Reference' },
  ])('tops the sidebar with the tabs, $tab current, on $path', ({ file, tab: current }) => {
    const aside = sidebarOf(readBuilt(`server/app/${file}`))
    const bars = elements(aside, 'nav').filter((nav) => nav.attributes['aria-label'] === 'Docs sections')

    expect(bars).toHaveLength(1)
    expect(
      elements(bars[0]?.inner ?? '', 'a').map((link) => ({
        title: textOf(link.inner),
        href: link.attributes.href,
        current: link.attributes['aria-current'] ?? null,
      })),
    ).toEqual(
      [
        { title: 'Guides', href: '/docs/getting-started' },
        { title: 'Reference', href: '/docs/config' },
      ].map((tab) => ({ ...tab, current: tab.title === current ? 'true' : null })),
    )
    // Fumadocs' own tab menu, a dropdown whose trigger opens a menu, is gone (`tabs={false}`). Search and the cookie
    // settings open dialogs.
    expect(tags(aside, 'button').filter((button) => button['aria-haspopup'] === 'menu')).toEqual([])
  })

  /**
   * The `href` of the docs page footer's link whose label is the given one, or `null` when it has none.
   */
  function footerLink(html: string, label: 'Previous page' | 'Next page'): string | null {
    const link = elements(html, 'a').find((anchor) => textOf(anchor.inner).startsWith(label))

    return link?.attributes.href ?? null
  }

  describe.each(sidebar.flatMap((tab) => pagesOfTab(tab).map((path, index, tabPages) => ({ path, index, tabPages }))))(
    'the previous and next links on $path',
    ({ path, index, tabPages }) => {
      it('lead to its neighbours in its tab', () => {
        const file = pages.find((page) => page.path === path)?.file ?? ''
        const html = readBuilt(`server/app/${file}`)

        expect(footerLink(html, 'Previous page')).toBe(tabPages[index - 1] ?? null)
        expect(footerLink(html, 'Next page')).toBe(tabPages[index + 1] ?? null)
      })
    },
  )
})

describe('the table of contents', () => {
  /**
   * The ids of the article's headings below its h1, in order: the headings a table of contents lists.
   */
  function headingIdsOf(html: string): string[] {
    const article = /<article\b[^>]*\sid="main"[^>]*>([\s\S]*?)<\/article>/.exec(html)?.[1] ?? ''

    return [...article.matchAll(/<h[2-6]\b[^>]*\sid="([^"]*)"/g)].map(([, id = '']) => decodeEntities(id))
  }

  /**
   * The first `<nav>` in the desktop table of contents' box, `#nd-toc`, or `undefined` when the page has no box.
   */
  function tocNavOf(html: string) {
    const start = html.indexOf('id="nd-toc"')

    return start === -1 ? undefined : elements(html.slice(start), 'nav')[0]
  }

  describe.each(pages.filter((page) => page.path.startsWith('/docs')))('on $path', ({ file }) => {
    const html = readBuilt(`server/app/${file}`)
    const headingIds = headingIdsOf(html)

    it('lists the headings under "On this page", in order, with the two plates after the list', () => {
      const nav = tocNavOf(html)

      if (headingIds.length === 0) {
        expect(nav).toBeUndefined()

        return
      }

      const inner = nav?.inner ?? ''
      const links = tags(inner, 'a')
        .map((link) => link.href ?? '')
        .filter((href) => href.startsWith('#'))
      const afterList = inner.slice(inner.lastIndexOf('</ol>'))

      expect(elements(inner, 'h2').map((heading) => textOf(heading.inner))).toEqual(['On this page'])
      expect(links).toEqual(headingIds.map((id) => `#${id}`))
      expect(tags(afterList, 'span').filter((span) => span['aria-hidden'] === 'true')).toHaveLength(2)
    })
  })
})

describe.each(pages)('links on the prerendered $path page', (page) => {
  const html = readBuilt(`server/app/${page.file}`)

  it('lead to pages and anchors the build has', () => {
    expect(brokenLinksOf(page.path, html)).toEqual([])
  })

  // So the check can't pass by finding no link at all.
  it('include at least one link to the site itself', () => {
    expect(sameSiteLinksOf(page.path, html)).not.toHaveLength(0)
  })
})

describe('the link check', () => {
  it('reports links to a missing page or anchor, and passes the rest', () => {
    const html = [
      '/docs/no-such-page',
      '/docs/getting-started#no-such-anchor',
      '#nowhere',
      '#',
      '#no%20such',
      '/docs/',
      '#%E0',
      'http://[',
      '/docs',
      '/docs/getting-started#main',
      'getting-started#main',
      '/docs/getting-started?x=1#main',
      '#main',
      'https://example.com/',
      '//example.com/',
      'mailto:a@b.c',
      '#nd-page',
    ]
      .map((href) => `<a href="${href}">A link</a>`)
      .join('')

    expect(brokenLinksOf('/docs/getting-started', html)).toEqual([
      '/docs/getting-started: /docs/no-such-page leads to no page',
      '/docs/getting-started: /docs/getting-started#no-such-anchor has no element with id "no-such-anchor"',
      '/docs/getting-started: #nowhere has no element with id "nowhere"',
      '/docs/getting-started: # has an empty fragment',
      '/docs/getting-started: #no%20such has no element with id "no such"',
      '/docs/getting-started: /docs/ ends in a slash',
      '/docs/getting-started: #%E0 is not a valid URL',
      '/docs/getting-started: http://[ is not a valid URL',
      '/docs/getting-started: /docs leads to no page',
    ])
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

describe('the redirects', () => {
  it('send /docs, which has no page, to Getting started for good', () => {
    const { redirects } = JSON.parse(readBuilt('routes-manifest.json')) as {
      redirects: { source: string; destination: string; statusCode: number }[]
    }

    expect(redirects.find((redirect) => redirect.source === '/docs')).toMatchObject({
      destination: '/docs/getting-started',
      statusCode: 308,
    })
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
