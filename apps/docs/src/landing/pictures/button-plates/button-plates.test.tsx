// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stageWith, stateOf } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import heroScene from '@/landing/scenes/button-plates/hero-scene'
import { heroSteps } from '@/landing/scenes/button-plates/hero-steps'
import { createSceneController, type SceneSnapshot } from '@/landing/scenes/runtime/scene'
import { ButtonPlates } from './button-plates'

const markup = renderToStaticMarkup(<ButtonPlates changed={312} allowed={20} />)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/**
 * The steps the plates show, and the counter's text.
 */
const plates = (stage: HTMLElement) => ({
  shown: stage.querySelector('[data-plates]')?.getAttribute('data-shown'),
  count: stage.querySelector('[data-count]')?.textContent,
})

describe('the hero scene on the plates the server renders', () => {
  it('renders every step and the whole count as its end state', () => {
    expect(plates(stageWith(markup))).toEqual({ shown: heroSteps.join(' '), count: '312' })
  })

  it('resets to the start state: no step shown, and the counter at 0', () => {
    const stage = stageWith(markup)

    heroScene.reset(stage)

    expect(plates(stage)).toEqual({ shown: '', count: '0' })
  })

  it("plays from the start state to exactly the server's end state, in F's three chapters", async () => {
    const stage = stageWith(markup)
    const end = stateOf(stage)
    const chapters: number[] = []
    const controller = createSceneController(stage, heroScene, (snapshot: SceneSnapshot) => {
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
