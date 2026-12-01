import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import type { StorybookConfig } from '@storybook/react-vite'
import tailwindcss from '@tailwindcss/vite'

const require = createRequire(import.meta.url)

/**
 * The design system's Storybook: a story file beside each component, and the foundations in `src/foundations/`.
 *
 * - Storybook loads a framework given by its package name from where Storybook itself is installed, which in this
 *   workspace finds whichever version pnpm hoisted, so the config gives the folder of the framework this package
 *   installs, as the test Storybooks do.
 * - Tailwind runs through its Vite plugin on the stylesheet `preview.tsx` imports.
 * - The theme global sets the page ground, so Storybook's own backgrounds tool is off.
 * - Vite warns about every module-level `'use client'` directive while it bundles, because it drops them. The client
 *   components keep them for the docs app's React Server Components, so those warnings are filtered out.
 */
const config: StorybookConfig = {
  framework: dirname(require.resolve('@storybook/react-vite/package.json')),
  stories: ['../src/**/*.stories.tsx'],
  core: { disableTelemetry: true },
  features: { backgrounds: false },
  viteFinal: (viteConfig) => {
    const onwarn = viteConfig.build?.rolldownOptions?.onwarn

    return {
      ...viteConfig,
      plugins: [...(viteConfig.plugins ?? []), tailwindcss()],
      build: {
        ...viteConfig.build,
        rolldownOptions: {
          ...viteConfig.build?.rolldownOptions,
          onwarn: (warning, warn) => {
            if (warning.code === 'MODULE_LEVEL_DIRECTIVE') {
              return
            }

            if (onwarn === undefined) {
              warn(warning)
            } else {
              onwarn(warning, warn)
            }
          },
        },
      },
    }
  },
}

export default config
