'use client'

import { SearchDialog } from '@fumadocs/base-ui/components/dialog/search'
import type { DefaultSearchDialogProps } from '@fumadocs/base-ui/components/dialog/search-default'
import { lazy, Suspense, useState } from 'react'
import { SearchEvents } from './search-events'

const DefaultSearchDialog = lazy(() => import('@fumadocs/base-ui/components/dialog/search-default'))

/**
 * Fumadocs' search dialog, downloaded with its search engine when the reader first opens it: Fumadocs' own mounts,
 * closed, as each page loads, and downloads the engine then. The search buttons are Base UI triggers, which open only
 * a mounted dialog, so an empty one stands in until the reader opens it and while it downloads. Its footer,
 * `SearchEvents`, sends the searches the reader settles on.
 * @public
 */
export function LazySearchDialog(props: DefaultSearchDialogProps) {
  const [opened, setOpened] = useState(props.open)

  if (props.open && !opened) {
    setOpened(true)
  }

  // It has no input, so the search never changes.
  const standIn = (
    <SearchDialog
      open={props.open}
      dialogHandle={props.dialogHandle}
      search=""
      onOpenChange={props.onOpenChange}
      onSearchChange={() => undefined}
    >
      {null}
    </SearchDialog>
  )

  if (!opened) {
    return standIn
  }

  return (
    <Suspense fallback={standIn}>
      <DefaultSearchDialog {...props} footer={<SearchEvents />} />
    </Suspense>
  )
}
