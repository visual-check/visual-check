import type { Metadata, MetadataRoute } from 'next'
import { siteUrl } from '@/site-metadata/site/site'

/**
 * Whether search engines may index the build: only Vercel's production deploy, never a preview or a local build.
 */
function isLiveSite(vercelEnv: string | undefined): boolean {
  return vercelEnv === 'production'
}

/**
 * The robots meta tag every page gets from the root layout, for the build's `VERCEL_ENV`: index and follow on the
 * live site, with large image previews; neither elsewhere, so a preview never competes with it in search results. A
 * page that is never indexed sets its own.
 * @public
 */
export function robotsMeta(vercelEnv: string | undefined): Metadata['robots'] {
  return isLiveSite(vercelEnv)
    ? { index: true, follow: true, 'max-image-preview': 'large' }
    : { index: false, follow: false }
}

/**
 * The site's robots.txt, for the build's `VERCEL_ENV`. Every build lets crawlers fetch every page: a crawler that may
 * not fetch a preview's page never sees its noindex. The live site also names its sitemap.
 * @public
 */
export function robotsTxt(vercelEnv: string | undefined): MetadataRoute.Robots {
  const rules = { userAgent: '*', allow: '/' }

  return isLiveSite(vercelEnv) ? { rules, sitemap: `${siteUrl}/sitemap.xml` } : { rules }
}
