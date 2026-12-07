import { Step, Steps } from '@fumadocs/base-ui/components/steps'
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from '@fumadocs/base-ui/layouts/spacious/page'
import { TOCDropdown, TOCPopover, TOCProvider } from '@fumadocs/base-ui/layouts/spacious/page/slots/toc'
import defaultMdxComponents from '@fumadocs/base-ui/mdx'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContentLink } from '@/docs-source/content-link/content-link'
import { PageFeedback } from '@/docs-source/page-feedback/page-feedback'
import { source } from '@/docs-source/source/source'
import { TocColumn } from '@/docs-source/table-of-contents/table-of-contents'

// The table of contents beside the page is ours (`TocColumn`), with one heading current at a time (`single`), which its
// plates mark. Tablets' header dropdown and phones' popover stay Fumadocs', in its `clerk` style: a cyan line beside
// the current heading on a faint rail. Fumadocs takes all four parts or none, so its provider comes along.
const tableOfContentsSlots = { provider: TOCProvider, main: TocColumn, popover: TOCPopover, dropdown: TOCDropdown }

interface DocsRouteProps {
  /**
   * The page's path under `/docs`, as segments: none for the index.
   */
  params: Promise<{ slug?: string[] }>
}

// Only the pages the build prerendered: any other address is the 404 page, and no function runs.
export const dynamicParams = false

export function generateStaticParams() {
  return source.generateParams()
}

/**
 * The docs page at the route's slug. With `dynamicParams` off, every slug is one of `generateStaticParams`'s.
 */
async function pageOf({ params }: DocsRouteProps) {
  const page = source.getPage((await params).slug)

  if (page === undefined) {
    notFound()
  }

  return page
}

// The title takes the root layout's ` · visual-check`. No `openGraph` or `twitter`: DESIGN.md › Pages.
export async function generateMetadata(props: DocsRouteProps): Promise<Metadata> {
  const page = await pageOf(props)

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: page.url },
  }
}

// The skip link's target, `#main`, wraps the page's content inside Fumadocs' article: Fumadocs' own <main> holds the
// page's header bar too, and the article keeps Fumadocs' `id="nd-page"`, its own skip link's target. The wrapper
// spaces its children as the article does. Its last child, before Fumadocs' footer with the previous and next pages,
// asks whether the page helped.
export default async function Page(props: DocsRouteProps) {
  const page = await pageOf(props)
  const Body = page.data.body

  return (
    <DocsPage
      toc={page.data.toc}
      slots={{ toc: tableOfContentsSlots }}
      tableOfContent={{ single: true }}
      tableOfContentPopover={{ style: 'clerk' }}
    >
      <div id="main" className="flex min-w-0 flex-col gap-4">
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription>{page.data.description}</DocsDescription>
        <DocsBody>
          <Body components={{ ...defaultMdxComponents, a: ContentLink, Steps, Step }} />
        </DocsBody>
        <PageFeedback />
      </div>
    </DocsPage>
  )
}
