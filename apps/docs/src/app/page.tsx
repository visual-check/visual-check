import type { Metadata } from 'next'
import { Agent } from '@/landing/sections/agent/agent'
import { Compared } from '@/landing/sections/compared/compared'
import { Faq } from '@/landing/sections/faq/faq'
import { Features } from '@/landing/sections/features/features'
import { Hero, installCommandId } from '@/landing/sections/hero/hero'
import { HowItWorks } from '@/landing/sections/how-it-works/how-it-works'
import { LastCall } from '@/landing/sections/last-call/last-call'
import { Problem } from '@/landing/sections/problem/problem'
import { Results } from '@/landing/sections/results/results'
import { Footer } from '@/site-chrome/footer/footer'
import { SiteHeader } from '@/site-chrome/site-header/site-header'
import { softwareApplicationJsonLd, websiteJsonLd } from '@/site-metadata/json-ld/json-ld'
import { JsonLdScript } from '@/site-metadata/json-ld/json-ld-script'

// The title and description are the site's own.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const sections = [
  { id: 'problem', label: 'Problem' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'agent', label: 'Coding agent' },
  { id: 'compare', label: 'Compare' },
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
        <Agent />
        <Compared />
        <Faq />
        <LastCall />
      </main>
      <Footer />
      <JsonLdScript data={websiteJsonLd()} />
      <JsonLdScript data={softwareApplicationJsonLd()} />
    </>
  )
}
