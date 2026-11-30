import { createMDX } from 'fumadocs-mdx/next'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {}

// Compiles content/docs with source.config.ts and writes the collections' entry files to .source/.
const withMDX = createMDX()

export default withMDX(nextConfig)
