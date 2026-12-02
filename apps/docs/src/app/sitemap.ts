import type { MetadataRoute } from 'next'
import { source } from '@/docs-source/source/source'
import { privacyPath, siteUrl } from '@/site-metadata/site/site'

// Every page search engines may index: the home page, the privacy page and every docs page, each last modified when
// the site was built. A new page joins here, with its expectations in test/prerendered-pages.test.ts.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return [
    { url: `${siteUrl}/`, lastModified },
    { url: `${siteUrl}${privacyPath}`, lastModified },
    ...source.getPages().map((page) => ({ url: `${siteUrl}${page.url}`, lastModified })),
  ]
}
