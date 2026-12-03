import { loader } from 'fumadocs-core/source'
import { describe, expect, it } from 'vitest'
import { tabLinks, withPressedTab } from './tab-links'

// A small docs tree shaped like the site's: two root folders, Guides with a group heading, Reference after it.
const tree = loader({
  baseUrl: '/docs',
  source: {
    files: [
      { type: 'meta', path: 'meta.json', data: { pages: ['(guides)', '(reference)'] } },
      {
        type: 'meta',
        path: '(guides)/meta.json',
        data: { title: 'Guides', root: true, pages: ['index', '---Write stories---', 'modes'] },
      },
      { type: 'meta', path: '(reference)/meta.json', data: { title: 'Reference', root: true, pages: ['config'] } },
      { type: 'page', path: '(guides)/index.mdx', data: { title: 'Docs' } },
      { type: 'page', path: '(guides)/modes.mdx', data: { title: 'Modes' } },
      { type: 'page', path: '(reference)/config.mdx', data: { title: 'Config' } },
    ],
  },
}).getPageTree()

/**
 * The tree's path to the page at `url`: its root folder, then the page.
 */
function pathTo(url: string) {
  for (const folder of tree.children) {
    if (folder.type !== 'folder') {
      continue
    }

    const page = folder.children.find((node) => node.type === 'page' && node.url === url)

    if (page !== undefined) {
      return [folder, page]
    }
  }

  throw new Error(`The fixture tree has no page at ${url}`)
}

describe('tabLinks', () => {
  it('gives one tab per root folder, in order, linking to its first page', () => {
    expect(tabLinks(tree, pathTo('/docs/modes'), '/docs/modes').map(({ title, url }) => ({ title, url }))).toEqual([
      { title: 'Guides', url: '/docs' },
      { title: 'Reference', url: '/docs/config' },
    ])
  })

  it.each([
    { pathname: '/docs', current: 'Guides' },
    { pathname: '/docs/modes', current: 'Guides' },
    { pathname: '/docs/config', current: 'Reference' },
  ])('makes $current current on $pathname', ({ pathname, current }) => {
    const tabs = tabLinks(tree, pathTo(pathname), pathname)

    expect(tabs.filter((tab) => tab.current).map((tab) => tab.title)).toEqual([current])
  })

  it('makes no tab current when the page is outside the tree', () => {
    expect(tabLinks(tree, [], '/docs/missing').some((tab) => tab.current)).toBe(false)
  })
})

describe('withPressedTab', () => {
  const tabs = [
    { title: 'Guides', url: '/docs', current: true },
    { title: 'Reference', url: '/docs/config', current: false },
  ]

  it('makes the pressed tab the only current one', () => {
    expect(withPressedTab(tabs, '/docs/config').map((tab) => tab.current)).toEqual([false, true])
  })

  it('leaves the tabs as they are with no pressed tab', () => {
    expect(withPressedTab(tabs, null)).toBe(tabs)
  })
})
