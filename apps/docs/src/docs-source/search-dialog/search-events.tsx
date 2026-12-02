'use client'

import { useSearch } from '@fumadocs/base-ui/components/dialog/search'
import { useEffect, useState } from 'react'
import { capture } from '@/analytics/events/capture'
import { docsSearched } from '@/analytics/events/events'
import { resultCount, settledSearches } from './settled-searches'

/**
 * Sends `docs_searched` for each search the reader settles on (`settledSearches`): a second after Fumadocs' last
 * results, or when the dialog closes, as picking a result does. It goes in Fumadocs' dialog as its footer, so it reads
 * the search and its results from the dialog's context, and renders nothing, which leaves the footer empty and
 * hidden.
 * @public
 */
export function SearchEvents() {
  const { open, data } = useSearch()
  // One reporter for the dialog's life: it keeps its timer and the last query between renders.
  const [searches] = useState(() =>
    settledSearches((query, count) => {
      capture(docsSearched(query, count))
    }),
  )

  useEffect(() => {
    if (data !== undefined) {
      searches.result(data.query, resultCount(data.items))
    }
  }, [data, searches])

  useEffect(() => {
    if (!open) {
      searches.flush()
    }
  }, [open, searches])

  useEffect(() => () => searches.flush(), [searches])

  return null
}
