import { Step, Steps } from '@fumadocs/base-ui/components/steps'
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from '@fumadocs/base-ui/layouts/spacious/page'
import defaultMdxComponents from '@fumadocs/base-ui/mdx'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContentLink } from '@/docs-source/content-link/content-link'
import { PageFeedback } from '@/docs-source/page-feedback/page-feedback'
import { source } from '@/docs-source/source/source'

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

// The article is the skip link's target, `#main`: Fumadocs' own <main> holds the page's header bar too. Its last child,
// before Fumadocs' footer with the previous and next pages, asks whether the page helped.
export default async function Page(props: DocsRouteProps) {
  const page = await pageOf(props)
  const Body = page.data.body

  return (
    <DocsPage id="main" toc={page.data.toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <Body components={{ ...defaultMdxComponents, a: ContentLink, Steps, Step }} />
      </DocsBody>
      <PageFeedback />
    </DocsPage>
  )
}
