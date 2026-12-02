import type { SearchResultItem } from 'fumadocs-core/search/client'

/**
 * How long the reader leaves a search as it is before it counts as the one they settled on.
 */
const settleAfterMs = 1000

/**
 * The searches the reader settled on, from Fumadocs' results as they type.
 */
interface SettledSearches {
  /**
   * Takes the results of a search, and counts it once the reader has left it for `settleAfterMs`, unless another
   * search comes first.
   */
  result: (query: string, resultCount: number) => void
  /**
   * Counts the last search at once, if it isn't counted yet, as when the dialog closes or the reader picks a result.
   */
  flush: () => void
}

/**
 * Reports each search the reader settles on once, through `report`: one they stop typing at for a second, or the last
 * one when they close the search, which picking a result does. The searches while they type never reach it, nor the
 * same search twice in a row.
 * @public
 */
export function settledSearches(report: (query: string, resultCount: number) => void): SettledSearches {
  let pending: { query: string; resultCount: number } | null = null
  let lastQuery: string | null = null
  let timer: ReturnType<typeof setTimeout> | undefined

  function flush() {
    clearTimeout(timer)

    if (pending !== null && pending.query !== lastQuery) {
      report(pending.query, pending.resultCount)
      lastQuery = pending.query
    }

    pending = null
  }

  return {
    result(query, resultCount) {
      pending = { query, resultCount }
      clearTimeout(timer)
      timer = setTimeout(flush, settleAfterMs)
    },
    flush,
  }
}

/**
 * How many results a search shows: its pages, headings and paragraphs, a table's rows included.
 * @public
 */
export function resultCount(items: readonly SearchResultItem[]): number {
  return items.reduce((count, item) => count + (item.type === 'table' ? item.rows.length : 1), 0)
}
