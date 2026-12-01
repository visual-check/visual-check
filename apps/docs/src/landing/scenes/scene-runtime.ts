import type * as Timeline from './scene'
import type { SceneController, SceneSnapshot } from './scene'
import { createAutoplay, type StageView } from './scene-autoplay'
import type { SceneLoader } from './scene-loaders'

/**
 * How long, at most, a stage's content stays hidden for its scene's script: from the page's start for a stage in view
 * when the page loads, otherwise from when the script starts loading. Also how long a click waits for the script.
 */
const scriptWaitMs = 3000

/**
 * The scene's script starts loading when its stage is this close to the viewport: a viewport's height.
 */
const nearViewport = '100% 0%'

/**
 * The visibility thresholds autoplay needs, fine enough for a stage taller than the viewport.
 */
const viewThresholds = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]

/**
 * What a client island would lose when a replay puts the stage's markup back.
 */
const interactiveElements = 'button, input, select, textarea, [contenteditable]'

/**
 * Where the scene's controls are: `idle` when they work, `pending` while a click waits for the script, and `failed`
 * when the script didn't load, so the controls hide and the end state stays.
 * @public
 */
export type SceneStatus = 'idle' | 'pending' | 'failed'

/**
 * What a scene's runtime needs from the page, so tests can give it fakes.
 * @public
 */
export interface SceneHost {
  /**
   * `<html>`. Its `data-motion="play"`, from the head script, says the stage's content is still hidden for a rewind.
   */
  root: Pick<Element, 'getAttribute' | 'setAttribute'>
  /**
   * Whether the reader asked for reduced motion.
   */
  reducedMotion: boolean
  /**
   * Whether this is a development build, which warns about stages that would break on replay.
   */
  development: boolean
  /**
   * Watches the stage with an IntersectionObserver, and returns what stops it.
   */
  observe(stage: HTMLElement, onViews: (views: StageView[]) => void, options: IntersectionObserverInit): () => void
  /**
   * Milliseconds since the page started loading, as `performance.now()`.
   */
  now(): number
  /**
   * Whether any of the stage is in the viewport, asked when the runtime attaches.
   */
  inViewport(stage: HTMLElement): boolean
  setTimeout(callback: () => void, ms: number): unknown
  clearTimeout(timer: unknown): void
  /**
   * Loads the timeline, its own chunk.
   */
  loadTimeline(): Promise<typeof Timeline>
  error(...data: unknown[]): void
  warn(...data: unknown[]): void
}

/**
 * What the runtime tells the controls.
 * @public
 */
export interface SceneCallbacks {
  /**
   * The scene's new snapshot.
   */
  onChange(snapshot: SceneSnapshot): void
  /**
   * The controls' new status.
   */
  onStatus(status: SceneStatus): void
}

/**
 * What the controls can do with a scene the runtime runs.
 * @public
 */
export interface AttachedScene {
  /**
   * Plays from the start, or replays.
   */
  play(): void
  /**
   * Pauses.
   */
  pause(): void
  /**
   * Resumes.
   */
  resume(): void
  /**
   * Plays from a chapter, or under reduced motion shows its end.
   */
  chapter(index: number): void
  /**
   * Stops everything and gives the stage back as the server rendered it, on unmount.
   */
  dispose(): void
}

/**
 * Runs a scene on its stage. It marks `<html>` with `data-scenes="ready"`, which keeps the head script from giving up.
 * Its script loads as the stage nears the viewport. Then the stage is claimed, and the app's site.css shows its
 * content: in its start state when it will play on its own (`createAutoplay`), otherwise in its end state. The end
 * state shows instead when the head script has already given up (`data-motion` is gone, so the content is showing and a
 * rewind would flash), when the script is late (see `scriptWaitMs`), and when it fails to load, which also hides the
 * controls. A click that comes before the script shows `pending` until the script arrives, and fails when it doesn't in
 * time.
 * @public
 */
export function attachScene(
  stage: HTMLElement,
  load: SceneLoader,
  host: SceneHost,
  { onChange, onStatus }: SceneCallbacks,
): AttachedScene {
  const autoplay = createAutoplay(!host.reducedMotion)
  let loading: Promise<void> | undefined
  let controller: SceneController | undefined
  let waitingAction: ((loaded: SceneController) => void) | undefined
  let lateScript: unknown
  let lateClick: unknown
  let disposed = false
  let failed = false
  const inViewAtStart = host.inViewport(stage)

  host.root.setAttribute('data-scenes', 'ready')

  if (host.development && stage.querySelector(interactiveElements) !== null) {
    host.warn(
      `The scene stage #${stage.id} holds interactive elements. A replay puts the server's markup back, which would break a client island in it.`,
    )
  }

  function claim() {
    stage.setAttribute('data-scene-claimed', '')
  }

  function mayRewind() {
    return host.root.getAttribute('data-motion') === 'play'
  }

  // The end state shows, and the scene plays only when asked.
  function keepEndState() {
    autoplay.cancel()
    claim()
  }

  function fail(error: unknown) {
    host.error(error)
    failed = true
    waitingAction = undefined
    host.clearTimeout(lateClick)
    keepEndState()
    onStatus('failed')
  }

  function runWaitingAction(loaded: SceneController) {
    const action = waitingAction

    if (action !== undefined) {
      waitingAction = undefined
      host.clearTimeout(lateClick)
      onStatus('idle')
      action(loaded)
    }
  }

  async function loadScene() {
    // A stage in view when the page loaded has been hidden since the page started: it waits only for what is left.
    const wait = inViewAtStart ? Math.max(0, scriptWaitMs - host.now()) : scriptWaitMs

    lateScript = host.setTimeout(keepEndState, wait)

    try {
      const [{ createSceneController }, { default: scene }] = await Promise.all([host.loadTimeline(), load()])

      host.clearTimeout(lateScript)

      if (disposed || failed) {
        return
      }

      if (!mayRewind()) {
        autoplay.cancel()
      }

      controller = createSceneController(stage, scene, onChange)
      autoplay.attach(controller)
      claim()
      runWaitingAction(controller)
    } catch (error) {
      host.clearTimeout(lateScript)

      if (!disposed) {
        fail(error)
      }
    }
  }

  function loaded() {
    loading ??= loadScene()

    return loading
  }

  function whenLoaded(action: (loaded: SceneController) => void) {
    autoplay.defer()

    if (controller !== undefined) {
      action(controller)

      return
    }

    if (failed) {
      return
    }

    waitingAction = action
    onStatus('pending')
    host.clearTimeout(lateClick)
    lateClick = host.setTimeout(() => fail(new Error(`The scene for #${stage.id} didn't load in time`)), scriptWaitMs)
    void loaded()
  }

  if (!mayRewind()) {
    keepEndState()
  }

  let stopNear = () => {}

  stopNear = host.observe(
    stage,
    (views) => {
      if (views.some((view) => view.isIntersecting)) {
        stopNear()
        void loaded()
      }
    },
    { rootMargin: nearViewport },
  )

  const stopView = host.observe(stage, (views) => views.forEach(autoplay.see), { threshold: viewThresholds })

  return {
    play: () => whenLoaded((loaded) => loaded.play()),
    pause() {
      autoplay.defer()
      controller?.pause()
    },
    resume() {
      autoplay.defer()
      controller?.resume()
    },
    chapter: (index) => whenLoaded((loaded) => (host.reducedMotion ? loaded.show(index) : loaded.jump(index))),
    dispose() {
      disposed = true
      stopNear()
      stopView()
      host.clearTimeout(lateScript)
      host.clearTimeout(lateClick)
      controller?.stop()
      stage.removeAttribute('data-scene-claimed')
    },
  }
}

/**
 * The page, for `attachScene`.
 * @public
 */
export function browserSceneHost(): SceneHost {
  return {
    root: document.documentElement,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    development: process.env.NODE_ENV !== 'production',
    observe(stage, onViews, options) {
      const observer = new IntersectionObserver((entries) => onViews(entries), options)

      observer.observe(stage)

      return () => observer.disconnect()
    },
    now: () => performance.now(),
    inViewport(stage) {
      const box = stage.getBoundingClientRect()

      return box.bottom > 0 && box.top < innerHeight
    },
    setTimeout: (callback, ms) => setTimeout(callback, ms),
    clearTimeout: (timer) => clearTimeout(timer as ReturnType<typeof setTimeout>),
    loadTimeline: () => import('./scene'),
    error: (...data) => console.error(...data),
    warn: (...data) => console.warn(...data),
  }
}
