import { type PackageManagerText, textFor } from '../package-manager/package-manager'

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
