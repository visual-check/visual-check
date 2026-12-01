import { describe, expect, it } from 'vitest'
import type { SceneController, ScenePlayback, SceneSnapshot } from './scene'
import { createAutoplay } from './scene-autoplay'

/**
 * A controller that records the calls autoplay makes, and plays, pauses and resumes like the real one.
 */
function fakeController() {
  const calls: string[] = []
  let snapshot: SceneSnapshot = { playback: 'idle', chapter: -1, played: false, rewound: false }
  const to = (playback: ScenePlayback, played = snapshot.played) => {
    snapshot = { ...snapshot, playback, played }
  }
  const controller: SceneController = {
    get snapshot() {
      return snapshot
    },
    rewind: () => calls.push('rewind'),
    play: () => {
      calls.push('play')
      to('playing', true)
    },
    pause: () => {
      calls.push('pause')
      to('paused')
    },
    resume: () => {
      calls.push('resume')
      to('playing')
    },
    jump: () => calls.push('jump'),
    show: () => calls.push('show'),
    stop: () => calls.push('stop'),
  }

  return { controller, calls, end: () => to('ended') }
}

/**
 * What the observer reports for a stage 400 pixels tall with `visible` pixels of it in a viewport 800 pixels tall.
 */
const view = (visible: number, stage = 400, viewport = 800) => ({
  isIntersecting: visible > 0,
  intersectionRect: { height: visible },
  boundingClientRect: { height: stage },
  rootBounds: { height: viewport },
})
const halfInView = view(200)
const partlyInView = view(80)
const outOfView = view(0)

describe('createAutoplay', () => {
  it('rewinds the stage, then plays once half of it is in view', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.attach(controller)
    autoplay.see(partlyInView)
    expect(calls).toEqual(['rewind'])

    autoplay.see(halfInView)
    expect(calls).toEqual(['rewind', 'play'])
  })

  it('plays as soon as the script loads when the stage is already in view', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.see(halfInView)
    autoplay.attach(controller)

    expect(calls).toEqual(['rewind', 'play'])
  })

  it('plays only once', () => {
    const { controller, calls, end } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.attach(controller)
    autoplay.see(halfInView)
    end()
    autoplay.see(outOfView)
    autoplay.see(halfInView)

    expect(calls).toEqual(['rewind', 'play'])
  })

  it('leaves the end state alone under reduced motion', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(false)

    autoplay.attach(controller)
    autoplay.see(halfInView)

    expect(calls).toEqual([])
  })

  it('leaves the end state alone once cancelled', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.cancel()
    autoplay.see(halfInView)
    autoplay.attach(controller)

    expect(calls).toEqual([])
  })

  it('pauses while the stage is out of view and resumes when half of it is back', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.attach(controller)
    autoplay.see(halfInView)
    autoplay.see(partlyInView)
    expect(calls).toEqual(['rewind', 'play'])

    autoplay.see(outOfView)
    autoplay.see(partlyInView)
    expect(calls).toEqual(['rewind', 'play', 'pause'])

    autoplay.see(halfInView)
    expect(calls).toEqual(['rewind', 'play', 'pause', 'resume'])
  })

  it('plays a stage taller than the viewport once it fills half of the viewport', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.attach(controller)
    autoplay.see(view(390, 2000, 800))
    expect(calls).toEqual(['rewind'])

    autoplay.see(view(400, 2000, 800))
    expect(calls).toEqual(['rewind', 'play'])
  })

  it('judges by the stage alone when the browser gives no viewport', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.attach(controller)
    autoplay.see({ ...view(200), rootBounds: null })

    expect(calls).toEqual(['rewind', 'play'])
  })

  it('keeps a scene paused once the reader has used a control', () => {
    const { controller, calls } = fakeController()
    const autoplay = createAutoplay(true)

    autoplay.attach(controller)
    autoplay.see(halfInView)
    autoplay.see(outOfView)
    autoplay.defer()
    autoplay.see(halfInView)

    expect(calls).toEqual(['rewind', 'play', 'pause'])
  })
})
