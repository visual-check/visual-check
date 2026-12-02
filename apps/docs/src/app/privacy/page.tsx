import { cn } from '@visual-check/design-system/class-names'
import { container } from '@visual-check/design-system/container'
import { Logo } from '@visual-check/design-system/logo'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Footer } from '@/site-chrome/footer/footer'
import { privacyPath } from '@/site-metadata/site/site'

export const metadata: Metadata = {
  title: 'Privacy',
  description:
    'What PostHog records on this site before you choose, after you accept and after you decline, where it goes, and how to change your choice.',
  alternates: { canonical: privacyPath },
}

/**
 * What PostHog records about a visitor who accepted, which a visitor who declined sends too, without an id.
 */
const recorded = [
  'the pages you view, when you leave them and how far down you scrolled',
  'the links and buttons you click, with their text, and clicks that did nothing or that you repeated quickly',
  'what you search for in the docs, and the searches that found nothing',
  'the commands and code you copy',
  'the links you follow to other sites',
  'visits to the page-not-found page, with the page you came from',
  'your answers to "Was this page helpful?"',
]

/**
 * One part of the page: its heading and its paragraphs.
 */
function PrivacySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 grid max-w-measure gap-3">
      <h2 className="m-0 type-h3">{title}</h2>
      {children}
    </section>
  )
}

/**
 * A name or an address, as the browser shows it.
 */
function InlineCode({ children }: { children: ReactNode }) {
  return <code className="rounded-sm bg-surface px-1 type-code-inline">{children}</code>
}

export default function PrivacyPage() {
  return (
    <>
      {/* The landing page's top row: the logo, linking home. */}
      <header className={cn(container, 'flex items-center py-6')}>
        <a href="/" aria-label="visual-check home" className="flex flex-none rounded-sm">
          <Logo size="default" />
        </a>
      </header>
      <main id="main" className={cn(container, 'pt-12 pb-18 md:pt-18 md:pb-24')}>
        <h1 className="m-0 type-h2 md:type-h1">Privacy</h1>
        <p className="mt-6 mb-0 max-w-measure text-pretty type-body-lg">
          We use PostHog, an analytics service, to see which pages people read and where the docs fall short. What it
          keeps about your visit depends on whether you accept or decline when the site asks, and you can change your
          answer at any time.
        </p>

        <PrivacySection title="Before you choose">
          <p className="m-0">
            Until you accept or decline, PostHog stores nothing in your browser and sends nothing. If you answer "Was
            this page helpful?" at the end of a docs page before you choose, PostHog sends that answer alone, with what
            you write after No, without a cookie, the same way it does when you decline.
          </p>
        </PrivacySection>

        <PrivacySection title="If you accept">
          <p className="m-0">
            PostHog sets a cookie and keeps some data in your browser's local storage. Both hold a random id that tells
            your visits apart, so we can see how people come back and move through the docs. With that id, PostHog
            records:
          </p>
          <ul className="m-0 grid list-disc gap-1 pl-6">
            {recorded.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="m-0">
            Accepting sends one more event, <InlineCode>$opt_in</InlineCode>, which records your choice.
          </p>
          <p className="m-0">
            With each event, PostHog also records your browser, operating system, device type and screen size, the page
            you came from, and any campaign parameters in the link that brought you here.
          </p>
          <p className="m-0">
            PostHog doesn't record your screen. It notes when you change a form field or send a form, such as the docs
            search box or the feedback form, but apart from your docs searches and what you write after answering No to
            "Was this page helpful?", it doesn't keep anything you type.
          </p>
        </PrivacySection>

        <PrivacySection title="If you decline">
          <p className="m-0">
            PostHog sets no cookies. It keeps one entry in your browser's local storage to remember that you declined,
            under a name that starts with <InlineCode>__ph_opt_in_out_</InlineCode>.
          </p>
          <p className="m-0">
            The page views and the other events listed above are still sent, without an id, so PostHog can't tell your
            visits apart. To count visitors, PostHog's servers make a hash from your IP address, your browser's user
            agent, this site's address and a random value that changes every day and is deleted once that day's events
            are processed. The hash can't be turned back into those details, and because the random value changes, you
            count as a new visitor each day.
          </p>
        </PrivacySection>

        <PrivacySection title="Where the data goes">
          <p className="m-0">
            Your browser sends the events to this site's own address, <InlineCode>/ingest</InlineCode>, which passes
            them on to PostHog's EU cloud, hosted in Frankfurt.
          </p>
          <p className="m-0">
            PostHog receives your IP address with each event, and our project has it discarded before the event is
            stored. If you accepted, PostHog first uses the address to look up roughly where you are, such as your
            country and city. If you declined, it removes the address before that step, so your events carry no
            location.
          </p>
        </PrivacySection>

        <PrivacySection title="What the site itself remembers">
          <p className="m-0">
            The site keeps your theme and your package manager in your browser's local storage, so the pages look the
            way you left them. Both stay in your browser, where only this site's pages read them.
          </p>
        </PrivacySection>

        <PrivacySection title="Changing your choice">
          <p className="m-0">
            Open Cookie settings in the footer, or at the bottom of the docs sidebar, to accept or decline again. Your
            new choice takes effect straight away.
          </p>
        </PrivacySection>
      </main>
      <Footer />
    </>
  )
}
