import type { ReactNode } from 'react'
import { cn } from '@/design-system/class-names'
import { container } from '@/design-system/container'
import { ColourBar, CropMarks, RegistrationMark } from '@/design-system/print-marks'

/**
 * A band's props.
 */
interface BandProps {
  /**
   * The section's id: an anchor the header can link to. Its heading's id adds `-title`.
   */
  id: string
  /**
   * The ground: bands alternate `page` and `surface` down the page.
   */
  tone: 'page' | 'surface'
  /**
   * The section's heading, in sentence case.
   */
  title: string
  /**
   * One line under the heading.
   */
  lead?: ReactNode
  /**
   * The section's content, below the heading.
   */
  children: ReactNode
  /**
   * Adds crop marks at the corners of the section's content, as on the hero, the features, the FAQ and the last call.
   */
  marks?: boolean
  /**
   * Makes the band the page's first screen, as prototype F's hero: a smaller top padding, the registration mark and
   * the colour bar over the heading, the heading as the page's `h1` at the hero size, and the lead as a sentence in
   * `h3` type that says what the product is.
   */
  hero?: boolean
}

/**
 * The hero's top row of print marks: the registration mark in the middle, the colour bar at the right.
 */
function PressMarks() {
  return (
    <div className="mb-8 grid grid-cols-3 items-center">
      <RegistrationMark className="col-start-2 justify-self-center" />
      <ColourBar className="justify-self-end" />
    </div>
  )
}

/**
 * The band's heading and lead: an `h2` over a muted line, or with `hero` the page's `h1` over a sentence.
 */
function BandHeading({ titleId, title, lead, hero }: Pick<BandProps, 'title' | 'lead' | 'hero'> & { titleId: string }) {
  if (hero) {
    return (
      <>
        <PressMarks />
        <h1 id={titleId} className="max-w-hero-title text-balance type-hero">
          {title}
        </h1>
        {lead === undefined ? null : <p className="mt-6 max-w-measure text-pretty type-h3">{lead}</p>}
      </>
    )
  }

  return (
    <>
      <h2 id={titleId} className="text-balance type-h2 md:type-h1">
        {title}
      </h2>
      {lead === undefined ? null : <p className="mt-4 text-muted type-body-lg">{lead}</p>}
    </>
  )
}

/**
 * One landing page section: a full-width band with its heading, an optional lead and the content, and with `marks`
 * crop marks at the content's corners. Sections are `space-18` from top and bottom on phones and `space-24` from `md`;
 * the hero is closer to the top.
 */
export function Band({ id, tone, title, lead, children, marks, hero = false }: BandProps) {
  const titleId = `${id}-title`
  const content = (
    <>
      <BandHeading titleId={titleId} title={title} lead={lead} hero={hero} />
      <div className="mt-8 md:mt-12">{children}</div>
    </>
  )

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        hero ? 'pt-8 pb-18 md:pt-12 md:pb-24' : 'py-18 md:py-24',
        tone === 'surface' ? 'bg-surface' : 'bg-page',
      )}
    >
      <div className={container}>
        {/* The marks frame the content box, inside the gutters: the trim, not the full bleed. */}
        {marks ? (
          <div className="relative">
            <CropMarks />
            {content}
          </div>
        ) : (
          content
        )}
      </div>
    </section>
  )
}
