// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stageWith, stateOf } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import { createSceneController, type SceneSnapshot } from '@/landing/scenes/runtime/scene'
import storybookScene from '@/landing/scenes/storybook-addon/storybook-scene'
import { addonStatuses, storybookSteps } from '@/landing/scenes/storybook-addon/storybook-steps'
import { StorybookAddon } from './storybook-addon'

const markup = renderToStaticMarkup(<StorybookAddon />)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const shown = (stage: HTMLElement) => stage.querySelector('[data-storybook]')?.getAttribute('data-shown')

/**
 * The status the line says: its variant with `data-current`, and its words.
 */
const said = (stage: HTMLElement) =>
  [...stage.querySelectorAll('[data-status] > [data-current]')].map(
    (variant) => `${variant.getAttribute('data-variant')}: ${variant.textContent}`,
  )

describe('the Storybook scene on the addon the server renders', () => {
  it('renders the end state: every step shown, and the update written', () => {
    const stage = stageWith(markup)

    expect(shown(stage)).toBe(storybookSteps.join(' '))
    expect(said(stage)).toEqual(['written: 2 written, 1 untouched'])
  })

  it('stacks every status the line can say, so it keeps one size', () => {
    const stage = stageWith(markup)

    expect([...stage.querySelectorAll('[data-status] > [data-variant]')].map((variant) => variant.textContent)).toEqual(
      [
        'Starting…',
        'Capturing 1 of 3…',
        'Capturing 2 of 3…',
        'Capturing 3 of 3…',
        '2 visual diffs',
        'Updating 1 of 3…',
        'Updating 2 of 3…',
        'Updating 3 of 3…',
        '2 written, 1 untouched',
      ],
    )
    expect(addonStatuses).toHaveLength(9)
  })

  it('resets to the start state: no step shown, and nothing said', () => {
    const stage = stageWith(markup)

    storybookScene.reset(stage)

    expect(shown(stage)).toBe('')
    expect(said(stage)).toEqual([])
  })

  it('captures each mode in turn, then wipes between the baseline and the snapshot', async () => {
    const stage = stageWith(markup)
    const controller = createSceneController(stage, storybookScene, () => {})

    controller.play()
    await vi.advanceTimersByTimeAsync(1900)

    expect(shown(stage)).toBe('checked default')
    expect(said(stage)).toEqual(['capturing-dark: Capturing 2 of 3…'])

    await vi.advanceTimersByTimeAsync(2000)

    expect(shown(stage)).toBe('checked default dark mobile viewer')
    expect(stage.querySelector('[data-wipe]')?.getAttribute('style')).toMatch(/^--wipe: \d+\.\d%;?$/)
  })

  it("plays from the start state to exactly the server's end state, in F's three chapters", async () => {
    const stage = stageWith(markup)
    const end = stateOf(stage)
    const chapters: number[] = []
    const controller = createSceneController(stage, storybookScene, (snapshot: SceneSnapshot) => {
      if (chapters.at(-1) !== snapshot.chapter) {
        chapters.push(snapshot.chapter)
      }
    })

    controller.play()
    await vi.runAllTimersAsync()

    expect(stateOf(stage)).toBe(end)
    expect(chapters).toEqual([-1, 0, 1, 2])
  })
})
