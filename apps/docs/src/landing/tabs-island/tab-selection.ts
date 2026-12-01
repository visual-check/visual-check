/**
 * Where each arrow key moves in a row of tabs: forward or back one.
 */
const steps: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/**
 * A key press, as the tabs read it.
 */
type KeyPress = Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey'>

/**
 * The tab a key moves to from the current one, in a row of `count` tabs, as in the WAI-ARIA tabs pattern and prototype
 * F: the arrows step through the tabs and wrap around, Home goes to the first and End to the last. A key held with Alt,
 * Ctrl or Meta is the browser's, such as Alt and an arrow for back and forward, and any other key moves nowhere:
 * `undefined`.
 */
export function tabForKey(press: KeyPress, current: number, count: number): number | undefined {
  if (press.altKey || press.ctrlKey || press.metaKey) {
    return undefined
  }

  if (press.key === 'Home') {
    return 0
  }

  if (press.key === 'End') {
    return count - 1
  }

  const step = steps[press.key]

  return step === undefined ? undefined : (current + step + count) % count
}

/**
 * The tab whose panel a URL's hash names, such as `#results-storybook`, given the panels' ids in tab order, or
 * `undefined` for any other hash.
 */
export function tabForHash(hash: string | null | undefined, panels: readonly string[]): number | undefined {
  const index = panels.findIndex((panel) => hash === `#${panel}`)

  return index < 0 ? undefined : index
}

/**
 * The buttons and modifier keys of a click.
 */
type Click = Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>

/**
 * The tab whose panel a clicked link points at, such as a "Next" link's `#results-storybook`. A click that asks the
 * browser for something else, such as opening the link in a new tab, selects no tab here: the new page reads the hash.
 */
export function tabForLink(
  href: string | null | undefined,
  click: Click,
  panels: readonly string[],
): number | undefined {
  const plain = click.button === 0 && !(click.metaKey || click.ctrlKey || click.shiftKey || click.altKey)

  return plain ? tabForHash(href, panels) : undefined
}
