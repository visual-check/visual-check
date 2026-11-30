import type { MetadataRoute } from 'next'
import { source } from '../docs-source/source'
import { siteUrl } from '../site-metadata/site'

// Every page search engines may index: the home page and every docs page. A new page joins here, with its
// expectations in test/prerendered-pages.test.ts.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/` }, ...source.getPages().map((page) => ({ url: `${siteUrl}${page.url}` }))]
}
