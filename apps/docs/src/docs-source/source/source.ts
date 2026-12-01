import { docs } from 'collections/server'
import { loader } from 'fumadocs-core/source'

/**
 * The docs pages under `/docs`, from `content/docs/`: each page's URL, title, description and compiled MDX, and the
 * sidebar's page tree.
 * @public
 */
export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
})
