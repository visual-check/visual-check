import tailwindcss from '@tailwindcss/vite'
import type { InlineConfig } from 'vite'

/**
 * What a Storybook built on the design system adds to its Vite config, in `viteFinal`: Tailwind, through its Vite plugin,
 * for the stylesheet the preview imports, and quiet about `'use client'`. Vite warns about every module-level
 * `'use client'` directive while it bundles, because it drops them. The client components keep them for an app's React
 * Server Components, so those warnings are filtered out. The package exports it as `./storybook/vite`, so the docs
 * app's Storybook builds the same way.
 * @public
 */
export function storybookViteConfig(viteConfig: InlineConfig): InlineConfig {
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
}
