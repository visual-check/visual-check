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

/**
 * The chapter a snapshot marks as current in the controls and in the chapter buttons outside them: the one that plays
 * or is paused, or -1 when none does, before the first play and after the end.
 */
export function playingChapterOf(snapshot: SceneSnapshot): number {
  return snapshot.playback === 'playing' || snapshot.playback === 'paused' ? snapshot.chapter : -1
}
