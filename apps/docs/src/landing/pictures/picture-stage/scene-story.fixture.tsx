import type { Decorator } from '@storybook/react-vite'
import { createSceneController, type Scene } from '@/landing/scenes/runtime/scene'

// How many frames a story waits for the scenes' controls before it gives up: about two seconds.
const framesToSettle = 120

// Holds all transitions still, so the parts a chapter changes don't fade from the end state the stage showed first.
const noTransitions = '*,*::before,*::after{transition:none!important}'

/**
 * Shows the end of one of a scene's chapters on the stage in `canvas`, for a story: the scene runs at once, with no
 * timers, up to the next chapter, as its controls show a chapter under reduced motion, then settles the stage on it.
 * Resolves once the stage shows the chapter, with no transitions left to run.
 * @public
 */
export async function showChapter(canvas: HTMLElement, scene: Scene, chapter: number): Promise<void> {
  const stage = canvas.querySelector<HTMLElement>('[data-scene-stage]')

  if (stage === null) {
    throw new Error('The story has no scene stage')
  }

  const style = document.createElement('style')

  style.textContent = noTransitions
  document.head.append(style)

  try {
    // The controller needs no disposing: a `show` runs to its end at once, with no timers, and leaves no listeners. Its
    // `stop` would put the end state back.
    await new Promise<void>((resolve) => {
      const controller = createSceneController(stage, scene, (snapshot) => {
        if (snapshot.playback === 'ended') {
          resolve()
        }
      })

      controller.show(chapter)
    })
    // Applies the chapter's styles while the transitions are off.
    stage.getBoundingClientRect()
  } finally {
    style.remove()
  }
}

/**
 * Waits until every scene in `canvas` has settled at rest, without timers: its controls' island has hydrated and
 * attached the scene, which claims the stage in its end state (`data-scene-claimed`) and shows the controls, which
 * keep their place `invisible` until then. Throws after `framesToSettle` frames.
 * @public
 */
export async function scenesSettled(canvas: HTMLElement): Promise<void> {
  const settled = () =>
    [...canvas.querySelectorAll<HTMLElement>('[data-scene-stage]')].every(
      (stage) =>
        stage.hasAttribute('data-scene-claimed') &&
        canvas.querySelector(`fieldset[aria-labelledby~="${stage.id}"]:not(.invisible)`) !== null,
    )

  for (let frame = 0; !settled(); frame++) {
    if (frame === framesToSettle) {
      throw new Error(`The scenes' controls didn't attach within ${framesToSettle} frames`)
    }

    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
}

/**
 * Gives a scene's story the width its demo has on the landing page: seven twelfths of the row from `lg`, the whole row
 * below it.
 * @public
 */
export const withDemoColumn: Decorator = (Story) => (
  <div className="grid lg:grid-cols-12">
    <div className="min-w-0 lg:col-span-7">
      <Story />
    </div>
  </div>
)
