import { createMDX } from 'fumadocs-mdx/next'
import type { NextConfig } from 'next'

// The design system ships its TypeScript and CSS as they are: Next compiles them.
const nextConfig: NextConfig = { transpilePackages: ['@visual-check/design-system'] }

// Compiles content/docs with source.config.ts and writes the collections' entry files to .source/.
const withMDX = createMDX()

export default withMDX(nextConfig)
