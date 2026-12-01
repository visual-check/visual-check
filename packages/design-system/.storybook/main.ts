import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import type { StorybookConfig } from '@storybook/react-vite'
import { storybookViteConfig } from '../storybook/vite'

const require = createRequire(import.meta.url)

/**
 * The design system's Storybook: a story file beside each component, and the foundations in `src/foundations/`.
 *
 * - Storybook loads a framework given by its package name from where Storybook itself is installed, which in this
 *   workspace finds whichever version pnpm hoisted, so the config gives the folder of the framework this package
 *   installs, as the test Storybooks do.
 * - Tailwind runs through its Vite plugin on the stylesheet `preview.tsx` imports, and the `'use client'` warnings are
 *   filtered out (`storybook/vite.ts`).
 * - The theme global sets the page ground, so Storybook's own backgrounds tool is off.
 */
const config: StorybookConfig = {
  framework: dirname(require.resolve('@storybook/react-vite/package.json')),
  stories: ['../src/**/*.stories.tsx'],
  core: { disableTelemetry: true },
  features: { backgrounds: false },
  viteFinal: storybookViteConfig,
}

export default config
