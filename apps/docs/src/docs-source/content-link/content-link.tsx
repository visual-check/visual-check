import Link from 'fumadocs-core/link'
import type { ComponentProps } from 'react'

/**
 * Whether a link leaves the site: an address with a scheme, such as `https:` or `mailto:`, or one that starts with `//`.
 * The same test as Fumadocs' own link, which opens such a link in a new tab.
 */
export function leavesSite(href: string): boolean {
  return /^\w+:/.test(href) || href.startsWith('//')
}

/**
 * The link a page's Markdown renders. A link to another site opens in a new tab, as Fumadocs' link does, and says so:
 * an arrow out of a box after its words, and the same in words for a screen reader. Every other link is Fumadocs'
 * own, which navigates through DocsLink.
 * @public
 */
export function ContentLink({ href = '', children, ...props }: ComponentProps<'a'>) {
  if (!leavesSite(href)) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <a href={href} rel="noreferrer noopener" target="_blank" {...props}>
      {children}
      {/* A word joiner keeps the icon on the line of the link's last word. */}
      <span className="whitespace-nowrap">
        {'\u2060'}
        {/* The design system's icon style: an outline in currentColor with a stroke width of 1.5. */}
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ms-1 inline-block size-icon align-middle"
        >
          <path d="M9 3h4v4M13 3 7.5 8.5M11.5 9.5V12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1h2.5" />
        </svg>
      </span>
      <span className="sr-only"> (opens another site in a new tab)</span>
    </a>
  )
}
