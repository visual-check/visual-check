import type { Scene } from './scene'

/**
 * Loads a scene's script, which is its own chunk.
 */
export type SceneLoader = () => Promise<{ default: Scene }>

// The registry imports every scene folder on purpose: it is the one place that names them all.
/**
 * Every scene on the site, by name. The island loads one only when its stage nears the viewport.
 * @public
 */
export const sceneLoaders = {
  hero: () => import('@/landing/scenes/button-plates/hero-scene'),
  terminal: () => import('@/landing/scenes/check-terminal/terminal-scene'),
  storybook: () => import('@/landing/scenes/storybook-addon/storybook-scene'),
  'pull-request': () => import('@/landing/scenes/pull-request-page/pull-request-scene'),
  'first-run': () => import('@/landing/scenes/first-run-terminal/first-run-scene'),
  agent: () => import('@/landing/scenes/agent-chat/agent-scene'),
  'sample-terminal': () => import('@/landing/scenes/sample-terminal/sample-scene'),
} satisfies Record<string, SceneLoader>

/**
 * A scene's name.
 * @public
 */
export type SceneName = keyof typeof sceneLoaders
