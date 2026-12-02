import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../class-names/class-names'

// The bar's own look: fixed across the bottom, set off the page by its top edge and the raised shadow.
const barLook = 'fixed inset-x-0 bottom-0 z-40 border-subtle border-t bg-raised text-primary shadow-raised' // taste-skill-ignore: bundle.css › .vc-consent's top edge.

/**
 * A consent bar's props: a `<section>`'s, such as its `id` and a class that hides it, and its parts.
 * @public
 */
export interface ConsentBarProps extends Omit<ComponentProps<'section'>, 'title' | 'aria-labelledby'> {
  /**
   * The title's id: the bar is labelled by it.
   */
  titleId: string
  /**
   * The question the bar asks, such as "Can we count your visit?".
   */
  title: ReactNode
  /**
   * The buttons, secondary and of the same weight, such as Decline and Accept. Each takes an equal share of the row and
   * at least `size-consent-action`.
   */
  actions: ReactNode
  /**
   * Why the bar asks, in a sentence or two, with a `textLink` to the privacy page.
   */
  children: ReactNode
}

/**
 * The system's consent bar (bundle.css › .vc-consent): a bar fixed across the bottom of the page, on `bg-raised` with a
 * `border-subtle` top edge and `shadow-raised`. Its text, a `body-strong` `<h2>` title over a `small`, `text-muted`
 * sentence, runs to `size-measure-narrow` before the buttons wrap under it. It has no scrim and traps no focus, so the
 * page stays usable while it shows. The app decides when it shows and what its buttons do.
 *
 * Its content is `size-container` wide with a `space-6` gutter at every width, so a page's stylesheet that repeats
 * plain utilities after the system's can't undo a responsive one. bundle.css's safe-area insets are left out: they are
 * zero unless the page's viewport covers the screen (`viewport-fit=cover`).
 * @public
 */
export function ConsentBar({ titleId, title, actions, children, className, ...props }: ConsentBarProps) {
  return (
    <section aria-labelledby={titleId} className={cn(barLook, className)} {...props}>
      <div className="mx-auto box-content flex max-w-container flex-wrap items-center gap-x-8 gap-y-4 px-6 py-4">
        <div className="grow basis-measure-narrow">
          <h2 id={titleId} className="m-0 type-body-strong">
            {title}
          </h2>
          <p className="mt-1 mb-0 text-muted type-small">{children}</p>
        </div>
        <div className="flex flex-wrap gap-2 *:min-w-consent-action *:flex-1">{actions}</div>
      </div>
    </section>
  )
}
