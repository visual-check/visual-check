import type { Scene } from './scene'

/**
 * Loads a scene's script, which is its own chunk.
 */
export type SceneLoader = () => Promise<{ default: Scene }>

/**
 * Every scene on the site, by name. The island loads one only when its stage nears the viewport.
 */
export const sceneLoaders = {
  hero: () => import('./hero-scene'),
  terminal: () => import('./terminal-scene'),
  storybook: () => import('./storybook-scene'),
  'pull-request': () => import('./pull-request-scene'),
  'first-run': () => import('./first-run-scene'),
  agent: () => import('./agent-scene'),
  'sample-terminal': () => import('./sample-scene'),
} satisfies Record<string, SceneLoader>

/**
 * A scene's name.
 * @public
 */
export type SceneName = keyof typeof sceneLoaders
