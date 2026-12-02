import type { ComponentProps } from 'react'
import { cn } from '../class-names/class-names'

/**
 * A switch's props: an `<input>`'s, less `type`, such as `name` and `defaultChecked`, and a name for the reader, given
 * by `aria-labelledby` (the setting's title) or `aria-label`.
 * @public
 */
export type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role'> &
  ({ 'aria-labelledby': string } | { 'aria-label': string })

/**
 * The system's switch (bundle.css › .vc-switch): a native checkbox with the switch role that turns one setting on or
 * off, such as analytics. It needs no script: a click or Space flips it, and a form reads it as any checkbox, by its
 * `name`. Off, a `bg-surface` track with a `border-strong` edge and a `text-muted` thumb; on, an `action-primary` track
 * whose `on-action-primary` thumb springs `size-switch-travel` across.
 * @public
 */
export function Switch({ className, ...props }: SwitchProps) {
  return (
    <span className="relative inline-block flex-none align-middle">
      <input
        type="checkbox"
        // biome-ignore lint/a11y/useAriaPropsForRole: a checkbox carries its own checked state; aria-checked would go stale.
        role="switch"
        className={cn(
          'peer m-0 block h-switch w-switch cursor-pointer appearance-none rounded-pill border border-strong bg-surface p-0 transition-fade checked:border-action-primary checked:bg-action-primary',
          className,
        )}
        {...props}
      />
      {/* The thumb. Its place is measured from the track's outer edge, so it sits in from the border evenly. */}
      <span className="pointer-events-none absolute inset-y-0 left-switch-thumb my-auto size-switch-thumb rounded-pill bg-text-muted transition-switch-thumb peer-checked:translate-x-switch-travel peer-checked:bg-on-action-primary" />
    </span>
  )
}
