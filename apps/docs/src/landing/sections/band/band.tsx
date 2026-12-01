import { cn } from '@visual-check/design-system/class-names'
import { container } from '@visual-check/design-system/container'
import { ColourBar, CropMarks, RegistrationMark } from '@visual-check/design-system/print-marks'
import type { ReactNode } from 'react'

/**
 * What every band has.
 */
interface BandBase {
  /**
   * The section's id: an anchor the header can link to. Its heading's id adds `-title`.
   */
  id: string
  /**
   * The ground: bands alternate `page` and `surface` down the page.
   */
  tone: 'page' | 'surface'
  /**
   * The section's heading, in sentence case: text, or text with a part that mustn't break, such as visual-check's name.
   */
  title: ReactNode
  /**
   * The section's content, below the heading. A section whose figure beside the heading is all it shows has none.
   */
  children?: ReactNode
  /**
   * Adds crop marks at the corners of the section's content, as on the hero, the features, the FAQ and the last call.
   */
  marks?: boolean
}

/**
 * The page's first screen, as prototype F's hero: a smaller top padding, the registration mark and the colour bar over
 * the heading, the heading as the page's `h1` at the hero size, and a sentence in `h3` type that says what the product
 * is.
 */
interface HeroBand extends BandBase {
  /**
   * Makes the band the page's first screen.
   */
  hero: true
  /**
   * The sentence under the heading that says what the product is.
   */
  lead: string
  /**
   * A hero has no section head.
   */
  intro?: never
  /**
   * A hero has no figure beside its heading.
   */
  beside?: never
  /**
   * The hero isn't the last call.
   */
  closing?: never
}

/**
 * Every other section: an `h2` over prototype F's section head, with a figure beside it or not.
 */
interface SectionBand extends BandBase {
  /**
   * Not the first screen.
   */
  hero?: false
  /**
   * Only the hero has a lead.
   */
  lead?: never
  /**
   * The blocks under the heading in prototype F's section head, such as the problem's points and its answer. The
   * section sets them; the head stacks them `space-4` apart.
   */
  intro?: ReactNode
  /**
   * A figure beside the heading and intro from `lg`, as in prototype F's features: each takes half the row, the
   * heading and intro `space-6` apart, and the content sits `space-24` below them. Under `lg` the figure follows the
   * intro. Nothing to render, such as `null`, keeps the usual head.
   */
  beside?: ReactNode
  /**
   * Puts the figure before the heading and intro from `lg`, `space-12` apart and both at the top, so the heading sits
   * where every other section's does, as in prototype F's agent section, where the figure is the section's whole
   * content.
   */
  besideFirst?: boolean
  /**
   * Keeps the heading to five twelfths of the row from `lg`, the first column of prototype F's FAQ head, so it breaks
   * where F's does.
   */
  narrowTitle?: boolean
  /**
   * Makes the band the page's last call, as prototype F's: the heading in the `closing` type style, `h2` on phones so
   * it keeps to two lines, and the content under it, each centred in the `closing` column, `space-6` apart.
   */
  closing?: boolean
}

/**
 * A band's props: the hero's, or another section's. A hero has no intro or figure, and a section no lead.
 */
type BandProps = HeroBand | SectionBand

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
 * The band's head, `space-12` over the content as in prototype F: an `h2` over the section's blocks, with `beside` a
 * figure next to them and `space-24` over the content, or with `hero` the page's `h1` over a sentence, `space-8` over
 * the content on phones. With no content under it, it has no space under it either. The last call's is its heading
 * alone, which its column spaces.
 */
function BandHeading({
  band,
  titleId,
}: {
  /**
   * The band's props.
   */
  band: BandProps
  /**
   * The heading's id, which names the section.
   */
  titleId: string
}) {
  if (band.hero) {
    return (
      <div className="mb-8 md:mb-12">
        <PressMarks />
        <h1 id={titleId} className="max-w-hero-title text-balance type-hero">
          {band.title}
        </h1>
        <p className="mt-6 max-w-measure text-pretty type-h3">{band.lead}</p>
      </div>
    )
  }

  if (band.closing) {
    return (
      <h2 id={titleId} className="text-balance type-h2 md:type-closing">
        {band.title}
      </h2>
    )
  }

  const heading = (
    <h2
      id={titleId}
      className={cn('max-w-measure-heading text-balance type-h2 md:type-h1', band.narrowTitle && 'lg:w-5/12')}
    >
      {band.title}
    </h2>
  )

  if (band.beside) {
    return (
      <div
        className={cn(
          'grid grid-cols-1 gap-12 lg:grid-cols-2',
          'items-start',
          !band.besideFirst && 'lg:gap-x-16',
          band.children !== undefined && 'mb-24',
        )}
      >
        <div className="grid min-w-0 content-start gap-6">
          {heading}
          {band.intro}
        </div>
        {band.besideFirst ? <div className="min-w-0 lg:order-first">{band.beside}</div> : band.beside}
      </div>
    )
  }

  return (
    <div className={cn('grid gap-4', band.children !== undefined && 'mb-12')}>
      {heading}
      {band.intro}
    </div>
  )
}

/**
 * One landing page section: a full-width band with its heading, an optional lead or intro and the content, and with
 * `marks` crop marks at the content's corners. Sections are `space-18` from top and bottom on phones and `space-24`
 * from `md`; the hero is closer to the top.
 * @public
 */
export function Band(props: BandProps) {
  const { id, tone, children, marks, hero } = props
  const titleId = `${id}-title`
  const content = props.closing ? (
    <div className="mx-auto grid max-w-closing grid-cols-1 justify-items-center gap-6 text-center">
      <BandHeading band={props} titleId={titleId} />
      {children}
    </div>
  ) : (
    <>
      <BandHeading band={props} titleId={titleId} />
      {children}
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
