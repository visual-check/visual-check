import { describe, expect, it } from 'vitest'
import { siteUrl } from '@/site-metadata/site/site'
import { robotsMeta, robotsTxt } from './indexing'

describe('robotsMeta', () => {
  it('lets search engines index and follow the live site, with large image previews', () => {
    expect(robotsMeta('production')).toEqual({ index: true, follow: true, 'max-image-preview': 'large' })
  })

  it.each([['preview'], ['development'], [undefined]])('keeps search engines out of a %s build', (vercelEnv) => {
    expect(robotsMeta(vercelEnv)).toEqual({ index: false, follow: false })
  })
})

describe('robotsTxt', () => {
  it('allows every page of the live site and points at its sitemap', () => {
    expect(robotsTxt('production')).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: `${siteUrl}/sitemap.xml`,
    })
  })

  it.each([['preview'], [undefined]])(
    'allows every page of a %s build, so crawlers see its noindex, and names no sitemap',
    (vercelEnv) => {
      expect(robotsTxt(vercelEnv)).toEqual({ rules: { userAgent: '*', allow: '/' } })
    },
  )
})
