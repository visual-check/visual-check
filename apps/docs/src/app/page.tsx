import type { Metadata } from 'next'
import { softwareApplicationJsonLd, websiteJsonLd } from '../site-metadata/json-ld'
import { JsonLdScript } from '../site-metadata/json-ld-script'

// The title and description are the site's own.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default function HomePage() {
  return (
    <main id="main" className="mx-auto max-w-container px-6 py-24 md:px-8">
      <h1 className="type-h1 md:type-display">visual-check</h1>
      <p className="mt-4 text-muted type-body-lg">Visual regression testing for Storybook.</p>
      <JsonLdScript data={websiteJsonLd()} />
      <JsonLdScript data={softwareApplicationJsonLd()} />
    </main>
  )
}
