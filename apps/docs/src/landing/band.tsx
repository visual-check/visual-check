import type { ReactNode } from 'react'
import { cn } from '@/design-system/class-names'
import { container } from '@/design-system/container'
import { CropMarks } from '@/design-system/print-marks'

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
}

/**
 * One landing page section after the hero: a full-width band with its `h2`, an optional one-line lead and the
 * content, and with `marks` crop marks at the content's corners.
 */
export function Band({ id, tone, title, lead, children, marks }: BandProps) {
  const titleId = `${id}-title`
  const content = (
    <>
      <h2 id={titleId} className="text-balance type-h2 md:type-h1">
        {title}
      </h2>
      {lead === undefined ? null : <p className="mt-4 text-muted type-body-lg">{lead}</p>}
      <div className="mt-8 md:mt-12">{children}</div>
    </>
  )

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn('py-12 md:py-24', tone === 'surface' ? 'bg-surface' : 'bg-page')}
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
