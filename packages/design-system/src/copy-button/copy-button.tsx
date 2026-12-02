'use client'

import { type MouseEvent, useEffect, useState, useSyncExternalStore } from 'react'
import type { PackageManagerText } from '../package-manager/package-manager'
import { copiedEvent, copiedFor, copyText } from './copy-text'

// How long the outcome of a copy shows.
const noticeForMs = 2000

const subscribeToNothing = () => () => {}

const announcements = {
  copied: 'Copied',
  failed: "Couldn't copy",
} as const

/**
 * The outcome of the last copy, while it shows.
 */
interface Notice {
  /**
   * Whether the clipboard took the text.
   */
  result: keyof typeof announcements
  /**
   * Counts the copies while a notice shows, so each one restarts the timer and is announced again.
   */
  attempt: number
}

/**
 * A copy button's props.
 */
interface CopyButtonProps {
  /**
   * What the button copies: the code without its `$` prompts. Given one text per package manager, it copies the
   * reader's, the one `<html data-pm>` shows.
   */
  text: PackageManagerText
  /**
   * The button's accessible name, such as "Copy the command". It starts with the visible "copy". With `look`, it is
   * the button's text.
   */
  label: string
  /**
   * The classes of a button that shows its label, such as a large primary button's, which a server component gives.
   * Without it, the button is a code block's.
   */
  look?: string
}

/**
 * A code block's copy button (bundle.css › .vc-code__copy): copies `text` (or the reader's package manager's form of
 * it), then says "copied" for a moment, and a polite live region tells screen readers how it went. The only script a
 * code block needs. With `look` it is a button of that look that shows `label`, then "Copied": both words are stacked
 * in one cell, the other one hidden, so the button keeps its width. It stays hidden, in place, until the page hydrates:
 * before that it would look operable and do nothing. Once the clipboard has the text, it dispatches `copiedEvent`
 * from itself, so an app can count the copies.
 *
 * @public
 */
export function CopyButton({ text, label, look }: CopyButtonProps) {
  const [notice, setNotice] = useState<Notice | null>(null)
  // False on the server and while the page hydrates, so the first render matches the HTML.
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const hidden = hydrated ? '' : ' invisible'

  useEffect(() => {
    if (notice === null) {
      return
    }

    const timer = setTimeout(() => setNotice(null), noticeForMs)

    return () => clearTimeout(timer)
  }, [notice])

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget
    const result = await copyText(text, document.documentElement, navigator.clipboard)

    if (result === 'copied') {
      button.dispatchEvent(
        new CustomEvent(copiedEvent, { bubbles: true, detail: copiedFor(text, document.documentElement) }),
      )
    }

    setNotice((previous) => ({ result, attempt: (previous?.attempt ?? 0) + 1 }))
  }

  const copied = notice?.result === 'copied'

  return (
    <>
      {look === undefined ? (
        <button
          type="button"
          aria-label={label}
          onClick={copy}
          className={`cursor-pointer rounded-sm px-code-copy-pad-x py-code-copy-pad-y text-code-muted hover-state:text-code${hidden}`}
        >
          {copied ? 'copied' : 'copy'}
        </button>
      ) : (
        <button type="button" onClick={copy} className={`${look}${hidden}`}>
          <span className="grid justify-items-center">
            <span className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}>{label}</span>
            <span className={`col-start-1 row-start-1 ${copied ? '' : 'invisible'}`}>Copied</span>
          </span>
        </button>
      )}
      <span aria-live="polite" className="sr-only">
        {/* A new node for each copy, so a screen reader announces a second copy too. */}
        {notice === null ? null : <span key={notice.attempt}>{announcements[notice.result]}</span>}
      </span>
    </>
  )
}
