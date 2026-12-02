import { type Copied, copiedEvent } from '@visual-check/design-system/copy-button'
import { type PackageManager, packageManagers } from '@visual-check/design-system/package-manager'
import { codeCopied, type SiteEvent } from '@/analytics/events/events'
import { closestToTarget } from '@/event-target/event-target'

/**
 * Fumadocs' copy button in a docs page's code block: the one button in its `figure.shiki`.
 */
const fumadocsCopyButton = 'figure.shiki button'

/**
 * The text Fumadocs' copy button in `figure` copies: the code block's `pre`, with its `.nd-copy-ignore` parts as line
 * breaks, as Fumadocs copies it.
 */
function fumadocsCodeOf(figure: Element): string {
  const pre = figure.querySelector('pre')

  if (pre === null) {
    return ''
  }

  const clone = pre.cloneNode(true) as Element

  for (const ignored of clone.querySelectorAll('.nd-copy-ignore')) {
    ignored.replaceWith('\n')
  }

  return clone.textContent ?? ''
}

/**
 * The package manager of the tab that shows `figure`, in a code block written as ` ```npm `, which Fumadocs shows in
 * one tab per package manager. `null` for any other code block.
 */
function packageManagerTabOf(figure: Element): PackageManager | null {
  const panel = figure.closest('[role="tabpanel"]')
  const tab = panel?.parentElement?.querySelector('[role="tab"][aria-selected="true"]')
  const name = tab?.textContent?.trim()

  return packageManagers.find((packageManager) => packageManager === name) ?? null
}

/**
 * Sends `code_copied` for every copy on the page, and returns what stops it: the design system's copy buttons, on the
 * landing page, dispatch `copiedEvent` once the clipboard has the text; Fumadocs' copy button in a docs page's code
 * block is counted on its press, with the text it copies and its package manager's tab.
 * @public
 */
export function startCopyEvents(send: (event: SiteEvent) => void): () => void {
  function onCopied(event: Event) {
    const { text, packageManager } = (event as CustomEvent<Copied>).detail

    send(codeCopied(text, packageManager, location.pathname))
  }

  function onClick(event: MouseEvent) {
    const figure = closestToTarget(event.target, fumadocsCopyButton)?.closest('figure')

    if (figure) {
      send(codeCopied(fumadocsCodeOf(figure), packageManagerTabOf(figure), location.pathname))
    }
  }

  document.addEventListener(copiedEvent, onCopied)
  document.addEventListener('click', onClick)

  return () => {
    document.removeEventListener(copiedEvent, onCopied)
    document.removeEventListener('click', onClick)
  }
}
