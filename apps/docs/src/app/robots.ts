import type { MetadataRoute } from 'next'
import { robotsTxt } from '@/site-metadata/indexing/indexing'

export default function robots(): MetadataRoute.Robots {
  return robotsTxt(process.env.VERCEL_ENV)
}
