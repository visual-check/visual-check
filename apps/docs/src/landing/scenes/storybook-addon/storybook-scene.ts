import { defineScene } from '@/landing/scenes/runtime/define-scene'
import type { SceneTimeline } from '@/landing/scenes/runtime/scene'
import { showVariant } from '@/landing/scenes/runtime/variants'
import { type AddonStatus, type StorybookStep, storybookModes } from './storybook-steps'

/**
 * The picture's root, which lists the steps shown in `data-shown`.
 */
const rootSelector = '[data-storybook]'

/**
 * The addon's status line, which stacks every status in a `data-variant` (`addonStatuses`).
 */
const statusSelector = '[data-status]'

/**
 * Where the wipe sits, as `--wipe` from the left: it starts in the middle, swings left, then right, and comes back.
 */
const wipeKeys = [50, 20, 80, 50]

/**
 * The wipe moves between two keys in this many frames, this far apart.
 */
const wipeFrames = 18
const wipeFrameMs = 28

/**
 * Eases in and out, as prototype F's wipe.
 */
function easeInOut(progress: number): number {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
}

/**
 * Adds a step's name to the root's `data-shown`, which shows that step's part.
 */
function show(root: Element, step: StorybookStep) {
  root.setAttribute('data-shown', `${root.getAttribute('data-shown') ?? ''} ${step}`.trim())
}

/**
 * Says a status on the addon's status line.
 */
function say(status: Element, said: AddonStatus) {
  showVariant(status, said)
}

/**
 * Presses one of the addon's buttons: `data-pressed` for a moment.
 */
async function press(t: SceneTimeline, button: Element) {
  button.setAttribute('data-pressed', '')
  await t.wait(180)
  button.removeAttribute('data-pressed')
}

/**
 * The Storybook scene (`StorybookAddon`), prototype F's, with its timings and chapters. Check: Check is pressed, and
 * the addon captures the story in each mode, adding its row. Slider: the viewer opens and the wipe swings between the
 * baseline and the snapshot, then turns to the visual diff. Update: Update is pressed, and the addon writes the two
 * baselines that differ.
 * @public
 */
const storybookScene = defineScene({
  reset(stage) {
    const root = stage.querySelector(rootSelector)
    const status = stage.querySelector(statusSelector)

    if (root === null || status === null) {
      throw new Error(`The Storybook scene's stage has no ${rootSelector} or ${statusSelector}`)
    }

    root.setAttribute('data-shown', '')
    showVariant(status, '')
  },
  async run(t) {
    const root = t.$(rootSelector)
    const status = t.$(statusSelector)
    const wipe = t.$('[data-wipe]')

    t.chapter(0)
    await t.wait(450)
    await press(t, t.$('[data-button="check"]'))
    say(status, 'starting')
    await t.wait(500)
    show(root, 'checked')

    for (const mode of storybookModes) {
      say(status, `capturing-${mode}`)
      await t.wait(650)
      show(root, mode)
    }

    say(status, 'diffs')
    await t.wait(600)

    t.chapter(1)
    show(root, 'viewer')

    for (let segment = 1; segment < wipeKeys.length; segment++) {
      const from = wipeKeys[segment - 1] ?? 50
      const to = wipeKeys[segment] ?? 50

      for (let frame = 1; frame <= wipeFrames; frame++) {
        wipe.style.setProperty('--wipe', `${(from + (to - from) * easeInOut(frame / wipeFrames)).toFixed(1)}%`)
        await t.wait(wipeFrameMs)
      }
    }

    // Back in the middle, where the stylesheet puts it.
    wipe.removeAttribute('style')
    await t.wait(350)
    show(root, 'diff')
    await t.wait(1500)

    t.chapter(2)
    await press(t, t.$('[data-button="update"]'))

    for (const mode of storybookModes) {
      say(status, `updating-${mode}`)
      await t.wait(480)
    }

    show(root, 'updated')
    say(status, 'written')
  },
})

export default storybookScene
