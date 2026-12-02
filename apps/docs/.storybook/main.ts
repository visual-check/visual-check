import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-vite'
import { storybookViteConfig } from '@visual-check/design-system/storybook/vite'
import type { Plugin } from 'vite'

const require = createRequire(import.meta.url)

// The module that reads the CLI's and the browser package's versions from their package.json files while Next builds
// the site, and the one the Storybook loads in its place.
const cliVersionModule = fileURLToPath(new URL('../src/landing/data/cli-version.ts', import.meta.url))
const cliVersionStub = fileURLToPath(new URL('./cli-version.ts', import.meta.url))

// The design system's Storybook while it runs with `storybook dev`.
const designSystemDevUrl = 'http://localhost:6007'

/**
 * Loads `.storybook/cli-version.ts` wherever the landing data imports `cli-version.ts`. That module reads files with
 * Node while the site builds, which a browser can't, and its versions change with every release, which would change
 * the stories' pictures.
 */
function cliVersionInBrowser(): Plugin {
  return {
    name: 'docs-storybook:cli-version',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!source.endsWith('cli-version')) {
        return null
      }

      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })

      return resolved?.id === cliVersionModule ? cliVersionStub : null
    },
  }
}

/**
 * The docs site's Storybook: a story file beside each landing picture, section and scene, each part of the site
 * chrome and each of the docs pages' own parts, with the design system's Storybook composed into its sidebar.
 *
 * - Storybook loads a framework given by its package name from where Storybook itself is installed, which in this
 *   workspace finds whichever version pnpm hoisted, so the config gives the folder of the framework this app
 *   installs, as the design system's does.
 * - Vite resolves the `@/` alias from tsconfig.json's paths, as the app's Vitest configs do.
 * - The design system's Vite config (`@visual-check/design-system/storybook/vite`) adds Tailwind, through its Vite
 *   plugin, for the stylesheet `preview.tsx` imports, and filters out the `'use client'` warnings. The app's
 *   postcss.config.mjs is for Next, so Vite doesn't load it.
 * - The app's `public/` folder is served at the root, as Next serves it, for the pictures' images of real runs.
 * - The theme global sets the page ground, so Storybook's own backgrounds tool is off.
 * - The design system's Storybook shows under "Design system": the one `storybook dev` serves on port 6007, or, in a
 *   static build, the one `DESIGN_SYSTEM_STORYBOOK_URL` names. Without that variable a static build composes nothing,
 *   so it never depends on a running server.
 */
const config: StorybookConfig = {
  framework: dirname(require.resolve('@storybook/react-vite/package.json')),
  stories: [
    '../src/landing/**/*.stories.tsx',
    '../src/site-chrome/**/*.stories.tsx',
    '../src/docs-source/**/*.stories.tsx',
  ],
  staticDirs: ['../public'],
  core: { disableTelemetry: true },
  features: { backgrounds: false },
  refs: (_config, { configType }) => {
    const url =
      process.env.DESIGN_SYSTEM_STORYBOOK_URL ?? (configType === 'DEVELOPMENT' ? designSystemDevUrl : undefined)

    return url === undefined ? {} : { 'design-system': { title: 'Design system', url } }
  },
  viteFinal: (viteConfig) =>
    storybookViteConfig({
      ...viteConfig,
      plugins: [...(viteConfig.plugins ?? []), cliVersionInBrowser()],
      resolve: { ...viteConfig.resolve, tsconfigPaths: true },
      css: { ...viteConfig.css, postcss: { plugins: [] } },
    }),
}

export default config
