import type { SceneController } from './scene'

/**
 * The share of the stage, or of the viewport for a stage taller than it, that must be in view for the scene to play.
 */
const inViewShare = 0.5

/**
 * What autoplay reads from the stage's IntersectionObserver entry.
 */
export interface StageView {
  /**
   * Whether any of the stage is in view.
   */
  isIntersecting: boolean
  /**
   * The part of the stage in view.
   */
  intersectionRect: { height: number }
  /**
   * The whole stage.
   */
  boundingClientRect: { height: number }
  /**
   * The viewport, `null` when the browser doesn't say.
   */
  rootBounds: { height: number } | null
}

/**
 * Whether the stage counts as in view: half of it, or for a stage taller than the viewport, half of the viewport.
 */
function isInView(view: StageView): boolean {
  const whole = Math.min(view.boundingClientRect.height, view.rootBounds?.height ?? Number.POSITIVE_INFINITY)

  return view.isIntersecting && view.intersectionRect.height >= inViewShare * whole
}

/**
 * When a scene plays without being asked: once, when half of its stage is in view (`isInView`), unless autoplay is off
 * (reduced motion) or cancelled (the head script gave up, or the scene's script came late or failed). A scene playing on its own or after a click pauses while its
 * stage is out of view, and resumes when half of it is back, unless the reader paused it.
 */
export interface Autoplay {
  /**
   * Hands over the scene's controller once its script has loaded, and rewinds the stage if the scene will play.
   */
  attach(controller: SceneController): void
  /**
   * Stops the scene from playing on its own: the stage keeps its end state.
   */
  cancel(): void
  /**
   * Takes the stage's new visibility.
   */
  see(view: StageView): void
  /**
   * The reader used a control, so a pause for being out of view no longer resumes on its own.
   */
  defer(): void
}

/**
 * Autoplay for one scene, on unless the reader asked for reduced motion.
 */
export function createAutoplay(on: boolean): Autoplay {
  let enabled = on
  let controller: SceneController | undefined
  let inView = false
  let pausedOutOfView = false

  function playIfDue() {
    const snapshot = controller?.snapshot

    if (enabled && inView && snapshot?.playback === 'idle' && !snapshot.played) {
      controller?.play()
    }
  }

  return {
    attach(loaded) {
      controller = loaded

      if (enabled) {
        loaded.rewind()
      }

      playIfDue()
    },
    cancel() {
      enabled = false
    },
    see(view) {
      inView = isInView(view)

      if (inView && pausedOutOfView) {
        pausedOutOfView = false
        controller?.resume()
      } else if (inView) {
        playIfDue()
      } else if (!view.isIntersecting && controller?.snapshot.playback === 'playing') {
        controller.pause()
        pausedOutOfView = true
      }
    },
    defer() {
      pausedOutOfView = false
    },
  }
}
