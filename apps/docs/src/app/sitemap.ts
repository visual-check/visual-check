import type { MetadataRoute } from 'next'
import { siteUrl } from '../site-metadata/site'

// Every page search engines may index. A new page joins here, with its expectations in test/prerendered-pages.test.ts.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/` }]
}
