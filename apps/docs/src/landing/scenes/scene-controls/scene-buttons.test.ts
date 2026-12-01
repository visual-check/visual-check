import { describe, expect, it } from 'vitest'
import type { SceneSnapshot } from '@/landing/scenes/runtime/scene'
import { playingChapterOf, sceneButtons, shownChapterOf } from './scene-buttons'

const snapshot = (change: Partial<SceneSnapshot>): SceneSnapshot => ({
  playback: 'idle',
  chapter: -1,
  played: false,
  rewound: false,
  ...change,
})

describe('sceneButtons', () => {
  it('offers Play before the scene has played', () => {
    expect(sceneButtons(snapshot({}))).toEqual({
      main: { action: 'play', label: 'Play demo', icon: 'play', text: 'Play' },
      replay: false,
    })
  })

  it('offers Pause and Replay while it plays', () => {
    expect(sceneButtons(snapshot({ playback: 'playing', played: true }))).toEqual({
      main: { action: 'pause', label: 'Pause demo', icon: 'pause' },
      replay: true,
    })
  })

  it('offers Resume and Replay while it is paused', () => {
    expect(sceneButtons(snapshot({ playback: 'paused', played: true }))).toEqual({
      main: { action: 'resume', label: 'Resume demo', icon: 'play' },
      replay: true,
    })
  })

  it('offers Replay once it has played to the end', () => {
    expect(sceneButtons(snapshot({ playback: 'ended', played: true }))).toEqual({
      main: { action: 'play', label: 'Replay demo', icon: 'replay', text: 'Replay' },
      replay: false,
    })
  })

  it('still offers Play after a chapter was shown without motion', () => {
    expect(sceneButtons(snapshot({ playback: 'ended', chapter: 1 }))).toEqual({
      main: { action: 'play', label: 'Play demo', icon: 'play', text: 'Play' },
      replay: false,
    })
  })
})

describe('playingChapterOf', () => {
  it('marks the chapter that plays or is paused, and none before the first play or after the end', () => {
    expect(playingChapterOf(snapshot({ playback: 'playing', chapter: 1, played: true }))).toBe(1)
    expect(playingChapterOf(snapshot({ playback: 'paused', chapter: 2, played: true }))).toBe(2)
    expect(playingChapterOf(snapshot({}))).toBe(-1)
    expect(playingChapterOf(snapshot({ playback: 'ended', chapter: 2, played: true }))).toBe(-1)
  })
})

describe('shownChapterOf', () => {
  it('outlines the last chapter while the stage shows its end state at rest', () => {
    expect(shownChapterOf(snapshot({}), 3)).toBe(2)
  })

  it('outlines none while the stage waits rewound in its start state, plays or is paused', () => {
    expect(shownChapterOf(snapshot({ rewound: true }), 3)).toBe(-1)
    expect(shownChapterOf(snapshot({ playback: 'playing', chapter: 1, played: true }), 3)).toBe(-1)
    expect(shownChapterOf(snapshot({ playback: 'paused', chapter: 1, played: true }), 3)).toBe(-1)
  })

  it('outlines the chapter a run or a jump without motion ended on, and the last after a failed script', () => {
    expect(shownChapterOf(snapshot({ playback: 'ended', chapter: 2, played: true }), 3)).toBe(2)
    expect(shownChapterOf(snapshot({ playback: 'ended', chapter: 1 }), 3)).toBe(1)
    expect(shownChapterOf(snapshot({ playback: 'ended', chapter: -1, played: true }), 3)).toBe(2)
  })

  it('outlines none in a scene without chapters', () => {
    expect(shownChapterOf(snapshot({ playback: 'ended', chapter: 0, played: true }), 0)).toBe(-1)
    expect(shownChapterOf(snapshot({}), 0)).toBe(-1)
  })
})
