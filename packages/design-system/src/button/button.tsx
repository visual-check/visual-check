import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '../class-names/class-names'
import { ArrowIcon } from '../icons/icons'

// The system's Button (bundle.css › .vc-btn). The button never moves: on hover its plates spring out, on press
// they spring back. `is-hover` and `is-active` force those states (the hover-state and active-state variants).
const buttonVariants = cva(
  'group/button inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent no-underline transition-plates disabled:pointer-events-none disabled:opacity-disabled aria-disabled:pointer-events-none aria-disabled:opacity-disabled',
  {
    variants: {
      variant: {
        primary:
          'bg-action-primary text-on-action-primary plates-primary hover-state:bg-action-primary-hover hover-state:plates-primary-out active-state:plates-primary',
        accent:
          'bg-action-accent text-on-action-accent plates-accent hover-state:bg-action-accent-hover hover-state:plates-accent-out active-state:plates-accent',
        secondary:
          'border-strong bg-transparent text-primary plates-secondary hover-state:border-text-primary hover-state:plates-secondary-out active-state:plates-secondary',
        ghost: 'bg-transparent text-primary hover-state:bg-surface',
      },
      size: {
        sm: 'min-h-control-sm px-3 py-button-sm-pad-y type-ui-sm',
        default: 'min-h-control px-4 py-button-pad-y type-ui',
        lg: 'min-h-control-lg px-button-lg-pad-x py-3 type-ui-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
)

/**
 * The classes of a button with the given look, for a client island whose buttons a server component styles. Never
 * import `button.tsx` into a client island: the island gets the string as a prop.
 * @public
 */
export function buttonClasses(look: VariantProps<typeof buttonVariants>): string {
  return buttonVariants(look)
}

/**
 * A button's props: a `<button>`'s (`type` is `button` unless given), or with `asChild` its one child's, such as a
 * link.
 * @public
 */
export type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /**
     * Renders the one child element (a link, say) with the button's look, instead of a `<button>`.
     */
    asChild?: boolean
    /**
     * Adds an arrow after the label that nudges forward on hover. Only on links to another page.
     */
    arrow?: boolean
  }

/**
 * The system's button: primary (one per view), accent (a marketing page's loudest action, never in docs pages),
 * secondary or ghost; sm, default or lg (the `size-control*` heights). Use `<a>` through `asChild` to navigate.
 * @public
 */
export function Button({ asChild, arrow, variant, size, className, children, ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className)
  const arrowIcon = arrow ? (
    <ArrowIcon className="transition-transform duration-spring ease-spring motion-safe:group-hover-state/button:translate-x-register" />
  ) : null

  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        <Slottable>{children}</Slottable>
        {arrowIcon}
      </Slot>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
      {arrowIcon}
    </button>
  )
}

/**
 * An icon button's props: an icon-only control needs a name.
 * @public
 */
export type IconButtonProps = ComponentProps<'button'> & {
  /**
   * What the button does, such as "visual-check on GitHub".
   */
  'aria-label': string
  /**
   * Renders the one child element (a link, say) with the icon button's look, instead of a `<button>`.
   */
  asChild?: boolean
}

/**
 * The system's icon button (bundle.css › .vc-icon-btn): a `size-icon-button` square, `text-muted` until hover. Its
 * icon pops and tilts on hover and shrinks on press. Its child is one `size="lg"` icon, or with `asChild` one
 * element (a link, say) whose child is the icon.
 * @public
 */
export function IconButton({ asChild, className, ...props }: IconButtonProps) {
  const classes = cn(
    'inline-grid size-icon-button cursor-pointer place-items-center rounded-md bg-transparent p-0 text-muted transition-fade hover-state:bg-surface hover-state:text-primary',
    '*:transition-transform *:duration-spring *:ease-spring motion-safe:hover-state:*:icon-pop',
    'active-state:*:duration-snap active-state:*:ease-snap motion-safe:active-state:*:icon-press',
    className,
  )

  if (asChild) {
    return <Slot className={classes} {...props} />
  }

  return <button type="button" className={classes} {...props} />
}
