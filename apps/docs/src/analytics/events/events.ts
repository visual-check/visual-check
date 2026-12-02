import type { PackageManager } from '@visual-check/design-system/package-manager'

/**
 * The events the site sends to PostHog besides its own (page views, page leaves, autocaptured clicks, rage and dead
 * clicks), each with its properties. They show where the docs fall short, and the privacy page lists them.
 *
 * A link to another site needs no event of its own: PostHog's autocaptured click on a link to another host carries
 * `$external_click_url`.
 * @public
 */
export interface EventProperties {
  /**
   * The reader copied a command or a code block, with a code block's or a command's copy button.
   */
  code_copied: {
    /**
     * What they copied, trimmed and cut to `copiedTextLimit` characters.
     */
    text: string
    /**
     * The package manager whose form of the command they copied, or `null` for code that is the same in all of them.
     */
    package_manager: PackageManager | null
    /**
     * The path of the page they copied it on.
     */
    path: string
  }
  /**
   * The reader settled on a docs search: they stopped typing for a second, or closed the search, as picking a result
   * does.
   */
  docs_searched: {
    /**
     * What they searched for, trimmed and cut to `queryLimit` characters.
     */
    query: string
    /**
     * How many results the search showed: pages, headings and paragraphs.
     */
    result_count: number
    /**
     * Whether the search found nothing, to filter the searches the docs can't answer.
     */
    found_nothing: boolean
  }
  /**
   * The reader landed on the page-not-found page.
   */
  page_not_found: {
    /**
     * The path they asked for.
     */
    path: string
    /**
     * The page that sent them, `document.referrer`, or `''` when the browser names none.
     */
    referrer: string
  }
}

/**
 * An event the site sends.
 * @public
 */
export type EventName = keyof EventProperties

/**
 * An event, ready for `posthog.capture`.
 * @public
 */
export type SiteEvent = { [Name in EventName]: { name: Name; properties: EventProperties[Name] } }[EventName]

/**
 * The longest copied text an event keeps. The site's commands and code blocks are public, and shorter.
 */
const copiedTextLimit = 500

/**
 * The longest search an event keeps.
 */
const queryLimit = 200

/**
 * `text` without the space around it, cut to `limit` characters.
 */
function trimmed(text: string, limit: number): string {
  return text.trim().slice(0, limit)
}

/**
 * The event for a copy of `text`, in `packageManager`'s form, on the page at `path`.
 * @public
 */
export function codeCopied(text: string, packageManager: PackageManager | null, path: string): SiteEvent {
  return {
    name: 'code_copied',
    properties: { text: trimmed(text, copiedTextLimit), package_manager: packageManager, path },
  }
}

/**
 * The event for a docs search the reader settled on, or `null` for an empty one.
 * @public
 */
export function docsSearched(query: string, resultCount: number): SiteEvent | null {
  const text = trimmed(query, queryLimit)

  if (text === '') {
    return null
  }

  return {
    name: 'docs_searched',
    properties: { query: text, result_count: resultCount, found_nothing: resultCount === 0 },
  }
}

/**
 * The event for a visit to the page-not-found page at `path`, from `referrer`.
 * @public
 */
export function pageNotFound(path: string, referrer: string): SiteEvent {
  return { name: 'page_not_found', properties: { path, referrer } }
}
