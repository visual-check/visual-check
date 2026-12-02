import type { ComponentProps } from 'react'
import { cn } from '../class-names/class-names'

/**
 * The system's text area (bundle.css › .vc-textarea): a box for a few lines of free text on `bg-raised`, whose
 * `border-strong` edge turns `text-primary` on hover (`is-hover` forces it). It fills its column, starts
 * `size-textarea-min` tall and grows when dragged. The consumer gives it a visible `<label>` that says what to write
 * and whether it is optional, and a `maxLength`; a placeholder is never its label.
 * @public
 */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'block min-h-textarea w-full resize-y rounded-md border border-strong bg-raised px-3 py-2 text-primary type-body transition-fade hover-state:border-text-primary',
        className,
      )}
      {...props}
    />
  )
}
