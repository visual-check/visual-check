// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineScene } from './define-scene'
import type { Scene, SceneSnapshot } from './scene'
import * as timeline from './scene'
import type { StageView } from './scene-autoplay'
import { attachScene, type SceneHost, type SceneStatus } from './scene-runtime'
import { stageWith } from './stage.fixture'

const endMarkup = '<p>end state</p>'

/**
 * What the observer reports for a stage 400 pixels tall with `visible` pixels of it in a viewport 800 pixels tall.
 */
const view = (visible: number): StageView => ({
  isIntersecting: visible > 0,
  intersectionRect: { height: visible },
  boundingClientRect: { height: 400 },
  rootBounds: { height: 800 },
})

/**
 * A scene's script that loads when the test says, or fails.
 */
function deferredScript() {
  let resolve: (module: { default: Scene }) => void = () => {}
  let reject: (error: Error) => void = () => {}
  const load = vi.fn(
    () =>
      new Promise<{ default: Scene }>((resolveLoad, rejectLoad) => {
        resolve = resolveLoad
        reject = rejectLoad
      }),
  )

  return { load, arrive: (scene: Scene) => resolve({ default: scene }), fail: (error: Error) => reject(error) }
}

/**
 * A scene that logs its resets and runs.
 */
function loggingScene(log: string[]): Scene {
  return defineScene({
    reset() {
      log.push('reset')
    },
    async run(t) {
      log.push('run')
      t.chapter(0)
      await t.wait(100)
      t.chapter(1)
    },
  })
}

interface Setup {
  /**
   * The value of `<html data-motion>`: `play` unless the head script gave up or the reader asked for reduced motion.
   */
  motion?: string | null
  reducedMotion?: boolean
  /**
   * Whether the stage is in the viewport when the runtime attaches.
   */
  inViewport?: boolean
  /**
   * `performance.now()` when the script starts loading.
   */
  now?: number
  /**
   * The stage's markup, the server's end state.
   */
  markup?: string
}

/**
 * Attaches a scene to a stage on a page with a fake viewport and timers, and gives the test the stage and the fakes.
 */
function attach(setup: Setup = {}) {
  const { stage, markupWrites } = stageWith(setup.markup ?? endMarkup)
  const root = document.createElement('html')

  if (setup.motion !== null) {
    root.setAttribute('data-motion', setup.motion ?? 'play')
  }

  const observers: { onViews: (views: StageView[]) => void; options: IntersectionObserverInit; stopped: boolean }[] = []
  const host: SceneHost = {
    root,
    reducedMotion: setup.reducedMotion ?? false,
    development: true,
    observe(_stage, onViews, options) {
      const observer = { onViews, options, stopped: false }

      observers.push(observer)

      return () => {
        observer.stopped = true
      }
    },
    now: () => setup.now ?? 0,
    inViewport: () => setup.inViewport ?? true,
    setTimeout: (callback, ms) => setTimeout(callback, ms),
    clearTimeout: (timer) => clearTimeout(timer as ReturnType<typeof setTimeout>),
    loadTimeline: async () => timeline,
    error: vi.fn(),
    warn: vi.fn(),
  }
  const script = deferredScript()
  const snapshots: SceneSnapshot[] = []
  const statuses: SceneStatus[] = []
  const attached = attachScene(stage, script.load, host, {
    onChange: (snapshot) => snapshots.push(snapshot),
    onStatus: (status) => statuses.push(status),
  })
  const [near, inView] = observers
  const claimed = () => stage.hasAttribute('data-scene-claimed')

  return {
    attached,
    stage,
    markupWrites,
    root,
    host,
    script,
    snapshots,
    statuses,
    claimed,
    nearViewport: () => near?.onViews([view(1)]),
    see: (visible: number) => inView?.onViews([view(visible)]),
    observers,
  }
}

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('attachScene', () => {
  it('says the runtime is ready, and loads the script only as the stage nears the viewport', async () => {
    const { root, script, nearViewport, observers } = attach()

    expect(root.getAttribute('data-scenes')).toBe('ready')
    expect(script.load).not.toHaveBeenCalled()

    nearViewport()
    nearViewport()

    expect(script.load).toHaveBeenCalledTimes(1)
    expect(observers[0]?.stopped).toBe(true)
    expect(observers[0]?.options.rootMargin).toBe('100% 0%')
  })

  it('rewinds the stage before it shows it, then plays once half of it is in view', async () => {
    const log: string[] = []
    const { script, claimed, nearViewport, see, snapshots } = attach()

    nearViewport()
    expect(claimed()).toBe(false)
    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(0)

    expect(log).toEqual(['reset'])
    expect(claimed()).toBe(true)

    see(200)
    await vi.advanceTimersByTimeAsync(500)

    expect(log).toEqual(['reset', 'run'])
    expect(snapshots.at(-1)?.playback).toBe('ended')
  })

  it('keeps the end state when the head script has already given up, so nothing flashes', async () => {
    const log: string[] = []
    const { script, claimed, nearViewport, see, attached, snapshots } = attach({ motion: null })

    expect(claimed()).toBe(true)

    nearViewport()
    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(0)
    see(400)
    await vi.advanceTimersByTimeAsync(500)
    expect(log).toEqual([])

    attached.play()
    await vi.advanceTimersByTimeAsync(500)

    expect(log).toEqual(['reset', 'run'])
    expect(snapshots.at(-1)?.playback).toBe('ended')
  })

  it('keeps the end state when the head script gives up while the script loads', async () => {
    const log: string[] = []
    const { script, root, claimed, nearViewport, see } = attach()

    nearViewport()
    root.removeAttribute('data-motion')
    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(0)
    see(400)
    await vi.advanceTimersByTimeAsync(500)

    expect(log).toEqual([])
    expect(claimed()).toBe(true)
  })

  it('keeps the end state under reduced motion, and plays when asked', async () => {
    const log: string[] = []
    const { script, claimed, nearViewport, see, attached } = attach({ motion: null, reducedMotion: true })

    nearViewport()
    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(0)
    see(400)
    expect(claimed()).toBe(true)
    expect(log).toEqual([])

    attached.chapter(0)
    await vi.advanceTimersByTimeAsync(0)

    expect(log).toEqual(['reset', 'run'])
  })

  it('shows the end state of a stage in view by 3 seconds after the page started, when its script is slow', async () => {
    const { claimed, nearViewport } = attach({ inViewport: true, now: 1200 })

    nearViewport()
    await vi.advanceTimersByTimeAsync(1799)
    expect(claimed()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(claimed()).toBe(true)
  })

  it('gives a stage below the fold 3 seconds from when its script starts loading', async () => {
    const { claimed, nearViewport } = attach({ inViewport: false, now: 20_000 })

    nearViewport()
    await vi.advanceTimersByTimeAsync(2999)
    expect(claimed()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(claimed()).toBe(true)
  })

  it('never rewinds when the script arrives after the end state showed', async () => {
    const log: string[] = []
    const { script, claimed, nearViewport, see, statuses } = attach()

    nearViewport()
    await vi.advanceTimersByTimeAsync(3000)
    expect(claimed()).toBe(true)

    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(0)
    see(400)
    await vi.advanceTimersByTimeAsync(500)

    expect(log).toEqual([])
    expect(statuses).toEqual([])
  })

  it('shows the end state and hides the controls when the script fails to load', async () => {
    const { script, claimed, nearViewport, host, statuses } = attach()

    nearViewport()
    script.fail(new Error('ChunkLoadError'))
    await vi.advanceTimersByTimeAsync(0)

    expect(claimed()).toBe(true)
    expect(statuses).toEqual(['failed'])
    expect(host.error).toHaveBeenCalledWith(new Error('ChunkLoadError'))
  })

  it('shows a click as pending until the script arrives, then plays', async () => {
    const log: string[] = []
    const { script, attached, statuses } = attach()

    attached.play()
    expect(statuses).toEqual(['pending'])
    expect(script.load).toHaveBeenCalledTimes(1)

    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(0)

    expect(statuses).toEqual(['pending', 'idle'])
    expect(log).toEqual(['reset', 'run'])
  })

  it('fails a click whose script never arrives, keeping the end state', async () => {
    const log: string[] = []
    const { script, attached, statuses, claimed } = attach({ motion: null })

    attached.chapter(1)
    await vi.advanceTimersByTimeAsync(3000)

    expect(statuses).toEqual(['pending', 'failed'])
    expect(claimed()).toBe(true)

    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(500)
    expect(log).toEqual([])
  })

  it('stops for good when disposed while the script loads', async () => {
    const log: string[] = []
    const { script, attached, claimed, nearViewport, observers, snapshots } = attach()

    nearViewport()
    attached.dispose()
    script.arrive(loggingScene(log))
    await vi.advanceTimersByTimeAsync(5000)

    expect(log).toEqual([])
    expect(snapshots).toEqual([])
    expect(claimed()).toBe(false)
    expect(observers.every((observer) => observer.stopped)).toBe(true)
  })

  it('gives the stage back as the server rendered it when disposed mid-run', async () => {
    const { script, attached, claimed, stage, markupWrites, nearViewport, see } = attach()

    nearViewport()
    script.arrive(loggingScene([]))
    await vi.advanceTimersByTimeAsync(0)
    see(400)
    await vi.advanceTimersByTimeAsync(50)
    expect(stage.getAttribute('aria-busy')).toBe('true')

    attached.dispose()

    expect(claimed()).toBe(false)
    expect(stage.hasAttribute('aria-busy')).toBe(false)
    expect(markupWrites).toEqual([endMarkup])
  })

  it("plays a hidden tab panel's stage only once it shows, even when its script arrives while it hides again", async () => {
    const log: string[] = []
    const { script, claimed, nearViewport, see, snapshots } = attach({ inViewport: false })
    const playback = () => snapshots.at(-1)?.playback

    // A hidden panel's stage has no box, so the observers find it out of view, and its script waits.
    see(0)
    await vi.advanceTimersByTimeAsync(5000)
    expect(script.load).not.toHaveBeenCalled()
    expect(claimed()).toBe(false)

    // Its tab is selected: the stage shows near the viewport, and its script starts loading.
    nearViewport()
    expect(script.load).toHaveBeenCalledTimes(1)

    // Another tab is selected before the script arrives: the stage is hidden again when it does.
    see(0)
    script.arrive(
      defineScene({
        reset: () => log.push('reset'),
        async run(t) {
          t.chapter(0)
          await t.wait(1000)
          log.push('end')
        },
      }),
    )
    await vi.advanceTimersByTimeAsync(5000)
    expect(claimed()).toBe(true)
    expect(log).toEqual(['reset'])
    expect(snapshots).toEqual([{ playback: 'idle', chapter: -1, played: false, rewound: true }])

    // Its tab again: the scene plays.
    see(400)
    await vi.advanceTimersByTimeAsync(200)
    expect(playback()).toBe('playing')

    // Another tab mid-play: the scene holds where it is.
    see(0)
    await vi.advanceTimersByTimeAsync(5000)
    expect(playback()).toBe('paused')
    expect(log).toEqual(['reset'])

    // Its tab again: the scene carries on to the end, and never plays again on its own.
    see(400)
    await vi.advanceTimersByTimeAsync(1000)
    expect(playback()).toBe('ended')
    see(0)
    see(400)
    await vi.advanceTimersByTimeAsync(2000)
    expect(log).toEqual(['reset', 'end'])
  })

  it('warns in development about a stage that holds interactive elements', () => {
    const { host } = attach({ markup: '<p>end state <button type="button">Copy</button></p>' })

    expect(host.warn).toHaveBeenCalledWith(expect.stringContaining('interactive elements'))
  })
})
