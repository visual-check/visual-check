'use client'

import NextLink from 'next/link'
import type { ComponentProps } from 'react'

/**
 * Whether a link stays in the docs: a docs page, or an anchor on the page.
 */
export function staysInDocs(href: string): boolean {
  return /^(?:\/docs(?:[/?#]|$)|#)/.test(href)
}

/**
 * The link Fumadocs renders, its sidebar's logo and the pages' Markdown links included: a client-side navigation
 * within the docs, a full page load anywhere else. A stylesheet stays in the page after a client-side navigation,
 * and fumadocs.css outside the docs would override the utilities in the app's site.css.
 * @public
 */
export function DocsLink({ href = '', prefetch, ...props }: ComponentProps<'a'> & { prefetch?: boolean }) {
  if (staysInDocs(href)) {
    // The same props: next/link only types its event handlers without an explicit `undefined`.
    return (
      <NextLink {...(props as Omit<ComponentProps<typeof NextLink>, 'href'>)} href={href} prefetch={prefetch ?? null} />
    )
  }

  return <a href={href} {...props} />
}
