import type { Scene } from './scene'

/**
 * Declares a scene module's default export, so `reset` and `run` get their types. It lives apart from the timeline, so
 * a scene's chunk carries only its own script: the island loads the timeline once, for every scene.
 * @public
 */
export function defineScene(scene: Scene): Scene {
  return scene
}
