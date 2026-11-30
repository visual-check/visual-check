import type { SceneSnapshot } from './scene'

/**
 * The scene's main button: what it does, its accessible name, its icon and its word, if it has one.
 */
export interface MainButton {
  /**
   * What a press does.
   */
  action: 'play' | 'pause' | 'resume'
  /**
   * The accessible name. It contains the visible word.
   */
  label: string
  /**
   * The icon.
   */
  icon: 'play' | 'pause' | 'replay'
  /**
   * The word after the icon: only before the first play and after the end.
   */
  text?: string
}

/**
 * The controls for a snapshot, as in prototype F: the main button, and whether a separate replay button shows beside
 * it while the scene plays or is paused.
 */
export function sceneButtons(snapshot: SceneSnapshot): { main: MainButton; replay: boolean } {
  const { playback, played } = snapshot

  if (playback === 'playing') {
    return { main: { action: 'pause', label: 'Pause demo', icon: 'pause' }, replay: true }
  }

  if (playback === 'paused') {
    return { main: { action: 'resume', label: 'Resume demo', icon: 'play' }, replay: true }
  }

  if (playback === 'ended' && played) {
    return { main: { action: 'play', label: 'Replay demo', icon: 'replay', text: 'Replay' }, replay: false }
  }

  return {
    main: { action: 'play', label: 'Play demo', icon: 'play', ...(played ? {} : { text: 'Play' }) },
    replay: false,
  }
}
