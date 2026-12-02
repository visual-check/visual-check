import type { ComponentProps, ReactNode } from 'react'
import { IconButton } from '../button/button'
import { cn } from '../class-names/class-names'
import { CloseIcon } from '../icons/icons'
import { Switch, type SwitchProps } from '../switch/switch'

/**
 * The system's dialog (bundle.css › .vc-dialog): a native `<dialog>`, `size-dialog` wide less the page gutter on
 * phones, on `bg-raised` over the `scrim`. Give it an `id`, `aria-labelledby` (its title's id) and `aria-describedby`
 * (its body's id), and open it from a client island with `showModal()`: the browser then traps the focus, closes it on
 * Escape and returns the focus to the control that opened it. Its parts, in order: `DialogHeader`, `DialogBody`, and a
 * `DialogForm` around `DialogSettings` and `DialogFooter`. One task per dialog; never open one on page load, or stack
 * two.
 * @public
 */
export function Dialog({ className, ...props }: ComponentProps<'dialog'>) {
  return (
    <dialog
      className={cn(
        'm-auto w-dialog max-w-none rounded-lg border border-subtle bg-raised p-0 text-primary shadow-raised backdrop:bg-scrim',
        className,
      )}
      {...props}
    />
  )
}

/**
 * A dialog header's props.
 * @public
 */
export interface DialogHeaderProps {
  /**
   * The title's id, which the dialog's `aria-labelledby` names.
   */
  id: string
  /**
   * The close button's accessible name, such as "Close cookie settings".
   */
  closeLabel: string
  /**
   * The title, such as "Cookie settings".
   */
  children: ReactNode
}

/**
 * A dialog's head (bundle.css › .vc-dialog__head): its `h3`-styled `<h2>` title, and an icon button that closes the
 * dialog. The button submits a `<form method="dialog">` of its own with the value `cancel`, so closing needs no script
 * and sets the dialog's `returnValue` to `cancel`.
 * @public
 */
export function DialogHeader({ id, closeLabel, children }: DialogHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 pt-6">
      <h2 id={id} className="m-0 type-h3">
        {children}
      </h2>
      <form method="dialog">
        <IconButton type="submit" value="cancel" aria-label={closeLabel}>
          <CloseIcon />
        </IconButton>
      </form>
    </div>
  )
}

/**
 * A dialog's body (bundle.css › .vc-dialog__body): one or two sentences in `small`, `text-muted`. Give it the `id` the
 * dialog's `aria-describedby` names.
 * @public
 */
export function DialogBody({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('m-0 px-6 pt-2 text-muted type-small', className)} {...props} />
}

/**
 * A dialog's form (`<form method="dialog">`), around its `DialogSettings` and `DialogFooter`. Each footer button is a
 * submit button with a `value`, such as `<Button type="submit" value="save">`: pressing one closes the dialog and sets
 * its `returnValue` to that value, with no script. The consumer listens for the dialog's `close` event, reads
 * `dialog.returnValue` and each switch by its name, `form.elements.<name>.checked`. The close button sets `cancel`;
 * Escape leaves `returnValue` as it was, so the consumer empties it before every `showModal()`. A closed form keeps what
 * the reader changed, so the consumer also sets each switch's `checked` back to the saved choice before every
 * `showModal()`.
 * @public
 */
export function DialogForm({ className, ...props }: Omit<ComponentProps<'form'>, 'method'>) {
  return <form method="dialog" className={cn('m-0', className)} {...props} />
}

/**
 * The list of `Setting` rows under a dialog's body (bundle.css has no class for it: this is the design system's
 * preview, a grid `space-3` apart, `space-6` in from the sides and under the body).
 * @public
 */
export function DialogSettings({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('grid gap-3 px-6 pt-6', className)} {...props} />
}

/**
 * A dialog's foot (bundle.css › .vc-dialog__foot): its buttons share its width and wrap on phones. One primary at most;
 * the rest secondary.
 * @public
 */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-wrap gap-2 p-6 *:flex-1', className)} {...props} />
}

/**
 * A setting row's props: its title and note, and on the right a state word, a switch or another control.
 * @public
 */
export type SettingProps = {
  /**
   * What the setting is, such as "Analytics with PostHog".
   */
  title: ReactNode
  /**
   * What it does, in a sentence or two, under the title and the control.
   */
  note: ReactNode
} & (
  | {
      /**
       * A word for a setting the reader can't change, such as "Always on".
       */
      state: string
      id?: string
      toggle?: never
      control?: never
    }
  | {
      /**
       * The title's id: the switch is labelled by it.
       */
      id: string
      /**
       * A switch's props, such as its `name` and `defaultChecked`. The switch takes the title as its name.
       */
      toggle: Omit<SwitchProps, 'aria-labelledby' | 'aria-label'>
      state?: never
      control?: never
    }
  | {
      /**
       * The title's id, which the control's `aria-labelledby` names.
       */
      id?: string
      /**
       * Any other control, labelled by the title's `id`.
       */
      control: ReactNode
      state?: never
      toggle?: never
    }
)

/**
 * What sits on a setting row's right: its state word, or its switch or other control, centred on the title.
 */
function SettingAction(props: SettingProps) {
  if (props.state !== undefined) {
    return <span className="self-center text-muted type-small">{props.state}</span>
  }

  return (
    <span className="flex self-center">
      {props.toggle === undefined ? props.control : <Switch {...props.toggle} aria-labelledby={props.id} />}
    </span>
  )
}

/**
 * A setting row (bundle.css › .vc-setting), on `bg-page` with a `border-subtle` outline: the title, the state word or
 * control on its right, and the note under both.
 * @public
 */
export function Setting(props: SettingProps) {
  return (
    <div className="grid grid-cols-setting gap-x-4 gap-y-1 rounded-md border border-subtle bg-page p-4 text-primary">
      <h3 id={props.id} className="m-0 type-body-strong">
        {props.title}
      </h3>
      <SettingAction {...props} />
      <p className="col-span-full m-0 text-muted type-small">{props.note}</p>
    </div>
  )
}
