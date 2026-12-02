import { createMDX } from 'fumadocs-mdx/next'
import type { NextConfig } from 'next'
import { posthogRewrites } from './src/analytics/posthog-config/posthog-config'

const nextConfig: NextConfig = {
  // The design system ships its TypeScript and CSS as they are: Next compiles them.
  transpilePackages: ['@visual-check/design-system'],
  // PostHog's requests go through the site, to /ingest. Its API paths end in a slash, which Next would redirect away.
  skipTrailingSlashRedirect: true,
  rewrites: async () => posthogRewrites(),
}

// Compiles content/docs with source.config.ts and writes the collections' entry files to .source/.
const withMDX = createMDX()

export default withMDX(nextConfig)
