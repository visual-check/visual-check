import { TOCProvider } from '@fumadocs/base-ui/components/toc'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { TOCItemType } from 'fumadocs-core/toc'
import { TableOfContents } from './table-of-contents'

/**
 * The Config page's headings, from "The config file" to "Local runs and CI": sections, subsections and a title with code.
 */
const configHeadings: TOCItemType[] = [
  { title: 'The config file', url: '#the-config-file', depth: 2 },
  { title: 'Keys', url: '#keys', depth: 2 },
  { title: 'Storybooks', url: '#storybooks', depth: 3 },
  { title: 'Browser', url: '#browser', depth: 3 },
  { title: 'Page errors and real network requests', url: '#page-errors-and-real-network-requests', depth: 2 },
  {
    title: (
      <>
        <code>timezone</code>, <code>locale</code> and <code>colorScheme</code>
      </>
    ),
    url: '#timezone-locale-and-colorscheme',
    depth: 2,
  },
  { title: 'Local runs and CI', url: '#local-runs-and-ci', depth: 2 },
]

const meta = {
  title: 'Docs/TableOfContents',
  component: TableOfContents,
  // Fumadocs' provider, with one heading current, as on a docs page; about as wide as the docs page's column.
  decorators: [
    (Story) => (
      <TOCProvider single toc={configHeadings}>
        <div className="max-w-measure-narrow p-4">
          <Story />
        </div>
      </TOCProvider>
    ),
  ],
} satisfies Meta<typeof TableOfContents>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The number of frames a story waits for the plates, about ten seconds.
 */
const framesToWait = 600

/**
 * Makes the heading whose link is `href` current, as a reader's click does: the story has no headings, so none is
 * current until then. Resolves once the plates sit at it, counting frames, without a timer. A first placement never
 * moves, so the story is still.
 */
async function choose(canvas: HTMLElement, href: string) {
  const link = canvas.querySelector<HTMLAnchorElement>(`a[href="${href}"]`)

  if (link === null) {
    throw new Error(`The table of contents has no link to ${href}`)
  }

  link.click()

  for (let frame = 0; link.closest('[data-current]') === null; frame++) {
    if (frame === framesToWait) {
      throw new Error(`The plates didn't mark ${href} within ${framesToWait} frames`)
    }

    await new Promise(requestAnimationFrame)
  }
}

/**
 * The first section current: the plates in register over the rail beside it, its title in ink.
 */
export const FirstHeading: Story = {
  play: ({ canvasElement }) => choose(canvasElement, '#the-config-file'),
}

/**
 * A subsection current: the plates beside its link, indented under its section.
 */
export const SubSection: Story = {
  play: ({ canvasElement }) => choose(canvasElement, '#browser'),
}

/**
 * A title with inline code current: the plates as tall as its link, which the code makes taller.
 */
export const InlineCode: Story = {
  play: ({ canvasElement }) => choose(canvasElement, '#timezone-locale-and-colorscheme'),
}
