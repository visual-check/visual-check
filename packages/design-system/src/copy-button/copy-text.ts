import {
  type PackageManager,
  type PackageManagerText,
  packageManagerFrom,
  textFor,
} from '../package-manager/package-manager'

/**
 * What a copy did.
 * @public
 */
export type CopyResult = 'copied' | 'failed'

/**
 * Copies a text, or the form of it that `<html data-pm>` shows. Without clipboard access (an insecure page, or the
 * reader said no) it fails, and the reader can still select the text.
 * @public
 */
export async function copyText(
  text: PackageManagerText,
  root: Pick<Element, 'getAttribute'>,
  clipboard: Pick<Clipboard, 'writeText'>,
): Promise<CopyResult> {
  try {
    await clipboard.writeText(textFor(text, root.getAttribute('data-pm')))

    return 'copied'
  } catch {
    return 'failed'
  }
}

/**
 * The event a copy button dispatches from itself, bubbling, once the clipboard took its text, so an app can count the
 * copies. Its `detail` is a `Copied`.
 * @public
 */
export const copiedEvent = 'vc-copied'

/**
 * What a copy button copied: the text, and the package manager whose form it was, or `null` for a text that is the
 * same in every package manager.
 * @public
 */
export interface Copied {
  /**
   * The text the clipboard took.
   */
  text: string
  /**
   * The package manager whose form of the text it was.
   */
  packageManager: PackageManager | null
}

/**
 * What a copy of `text` copies on a page whose `<html data-pm>` is `root`'s.
 * @public
 */
export function copiedFor(text: PackageManagerText, root: Pick<Element, 'getAttribute'>): Copied {
  const packageManager = root.getAttribute('data-pm')

  return {
    text: textFor(text, packageManager),
    packageManager: typeof text === 'string' ? null : packageManagerFrom(packageManager),
  }
}
