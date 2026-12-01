import { defineScene } from '@/landing/scenes/runtime/define-scene'
import type { HeroStep } from './hero-steps'

// The counter counts up in this many steps, this far apart, easing out.
const countSteps = 24
const countStepMs = 40

/**
 * The plates' element in the stage, which lists the steps shown in `data-shown`.
 */
const platesSelector = '[data-plates]'

/**
 * The counter, whose `data-count` is the number it counts up to.
 */
const countSelector = '[data-count]'

/**
 * Adds a step's name to the plates' `data-shown`, which shows that step's part.
 */
function show(plates: Element, step: HeroStep) {
  plates.setAttribute('data-shown', `${plates.getAttribute('data-shown') ?? ''} ${step}`.trim())
}

/**
 * The hero's scene (`ButtonPlates`), prototype F's, with its timings and chapters (`heroChapters`). Snapshot: the
 * baseline plate prints, the snapshot plate slides into register over it, and the ink prints where both do. Change: the
 * snapshot's new padding reshapes its button. Count: a ring marks the change and the counter counts the pixels that
 * changed, then the `changed` badge shows.
 * @public
 */
const heroScene = defineScene({
  reset(stage) {
    const plates = stage.querySelector(platesSelector)

    if (plates === null) {
      throw new Error(`The hero scene's stage has no ${platesSelector}`)
    }

    // A copy in the start state replaces the server's nodes, which are styled in the end state: changed in place,
    // they would animate back to the start.
    const start = plates.cloneNode(true) as Element
    const count = start.querySelector(countSelector)

    if (count === null) {
      throw new Error(`The hero scene's stage has no ${countSelector}`)
    }

    start.setAttribute('data-shown', '')
    count.textContent = '0'
    plates.replaceWith(start)
  },
  async run(t) {
    const plates = t.$(platesSelector)
    const count = t.$(countSelector)
    const total = Number(count.getAttribute('data-count'))

    t.chapter(0)
    show(plates, 'baseline')
    await t.wait(380)
    show(plates, 'snapshot')
    await t.wait(950)
    show(plates, 'ink')
    await t.wait(520)
    t.chapter(1)
    show(plates, 'change')
    await t.wait(760)
    t.chapter(2)
    show(plates, 'mark')
    await t.wait(560)

    for (let step = 1; step <= countSteps; step++) {
      const progress = 1 - (1 - step / countSteps) ** 3

      count.textContent = String(Math.round(total * progress))
      await t.wait(countStepMs)
    }

    await t.wait(200)
    show(plates, 'done')
  },
})

export default heroScene
