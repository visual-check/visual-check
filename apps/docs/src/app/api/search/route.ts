import { createFromSource } from 'fumadocs-core/search/server'
import { source } from '../../../docs-source/source'

// The docs' search index, exported at build as a static file. The search dialog downloads it and searches in the
// browser, so no function runs when someone searches.
export const revalidate = false

export const { staticGET: GET } = createFromSource(source)
