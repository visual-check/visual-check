/**
 * What {@link isPlainClick} reads of a click: its button, its modifier keys, and whether a handler cancelled it.
 * @public
 */
export interface ClickFacts {
  /**
   * The pressed button: 0 for the primary one.
   */
  button: number
  /**
   * Whether the command key (Windows key elsewhere) was held.
   */
  metaKey: boolean
  /**
   * Whether the control key was held.
   */
  ctrlKey: boolean
  /**
   * Whether the shift key was held.
   */
  shiftKey: boolean
  /**
   * Whether the alt (option) key was held.
   */
  altKey: boolean
  /**
   * Whether a handler already cancelled the click.
   */
  defaultPrevented: boolean
}

// The keys that turn a click on a link into opening it elsewhere: a new tab or window, or a download.
const modifierKeys = ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const

/**
 * Whether `event` is a plain primary click, the only kind on which Next's `Link` navigates in the page: no modifier
 * key, the primary button, and not cancelled.
 * @public
 */
export function isPlainClick(event: ClickFacts): boolean {
  return !event.defaultPrevented && event.button === 0 && !modifierKeys.some((key) => event[key])
}
