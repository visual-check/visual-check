import type { Metadata } from 'next'
import { Footer } from '@/design-system/footer'
import { SiteHeader } from '@/design-system/site-header'
import { Agent } from '@/landing/agent'
import { Compared } from '@/landing/compared'
import { Faq } from '@/landing/faq'
import { Features } from '@/landing/features'
import { Hero, installCommandId } from '@/landing/hero'
import { HowItWorks } from '@/landing/how-it-works'
import { LastCall } from '@/landing/last-call'
import { Problem } from '@/landing/problem'
import { Results } from '@/landing/results'
import { softwareApplicationJsonLd, websiteJsonLd } from '@/site-metadata/json-ld'
import { JsonLdScript } from '@/site-metadata/json-ld-script'

// The title and description are the site's own.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const sections = [
  { id: 'problem', label: 'Problem' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'compare', label: 'Compare' },
  { id: 'agent', label: 'Coding agent' },
  { id: 'faq', label: 'FAQ' },
]

export default function HomePage() {
  return (
    <>
      <SiteHeader revealAfter={installCommandId} sections={sections} />
      <main id="main">
        <Hero />
        <Problem />
        <Results />
        <HowItWorks />
        <Features />
        <Compared />
        <Agent />
        <Faq />
        <LastCall />
      </main>
      <Footer />
      <JsonLdScript data={websiteJsonLd()} />
      <JsonLdScript data={softwareApplicationJsonLd()} />
    </>
  )
}
