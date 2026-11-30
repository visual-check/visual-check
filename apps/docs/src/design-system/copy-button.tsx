'use client'

import { useEffect, useState } from 'react'
import { copyText } from './copy-text'
import type { PackageManagerText } from './package-manager'

// How long the outcome of a copy shows.
const noticeForMs = 2000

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
   * The button's accessible name, such as "Copy the command". It starts with the visible "copy".
   */
  label: string
}

/**
 * A code block's copy button (bundle.css › .vc-code__copy): copies `text` (or the reader's package manager's form of
 * it), then says "copied" for a moment, and
 * a polite live region tells screen readers how it went. The only script a code block needs.
 */
export function CopyButton({ text, label }: CopyButtonProps) {
  const [notice, setNotice] = useState<Notice | null>(null)

  useEffect(() => {
    if (notice === null) {
      return
    }

    const timer = setTimeout(() => setNotice(null), noticeForMs)

    return () => clearTimeout(timer)
  }, [notice])

  async function copy() {
    const result = await copyText(text, document.documentElement, navigator.clipboard)

    setNotice((previous) => ({ result, attempt: (previous?.attempt ?? 0) + 1 }))
  }

  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={copy}
        className="cursor-pointer rounded-sm px-code-copy-pad-x py-code-copy-pad-y text-code-muted hover-state:text-code"
      >
        {notice?.result === 'copied' ? 'copied' : 'copy'}
      </button>
      <span aria-live="polite" className="sr-only">
        {/* A new node for each copy, so a screen reader announces a second copy too. */}
        {notice === null ? null : <span key={notice.attempt}>{announcements[notice.result]}</span>}
      </span>
    </>
  )
}
