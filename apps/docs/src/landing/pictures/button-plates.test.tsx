import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import heroScene from '@/landing/scenes/hero-scene'
import type { SceneTimeline } from '@/landing/scenes/scene'
import { ButtonPlates } from './button-plates'

/**
 * A stand-in for an element the hero scene touches: its attributes and its text.
 */
interface FakeNode {
  readonly attributes: Map<string, string>
  textContent: string
  getAttribute(name: string): string | null
  setAttribute(name: string, value: string): void
}

/**
 * A stand-in for the plates' element and its counter.
 */
interface FakePlates extends FakeNode {
  readonly count: FakeNode
  querySelector(selector: string): FakeNode | null
  cloneNode(deep: boolean): FakePlates
  replaceWith(next: FakePlates): void
}

function fakeNode(attributes: Record<string, string>, textContent: string): FakeNode {
  const node: FakeNode = {
    attributes: new Map(Object.entries(attributes)),
    textContent,
    getAttribute: (name) => node.attributes.get(name) ?? null,
    setAttribute: (name, value) => {
      node.attributes.set(name, value)
    },
  }

  return node
}

/**
 * A stage holding the plates as the server rendered them: their `data-shown`, and the counter's `data-count` and
 * text, read from the markup. `replaceWith` swaps the stage's plates, as in a page.
 */
function stageFrom(markup: string) {
  const shown = /data-shown="([^"]*)"/.exec(markup)?.[1]
  const [, target, text] = /data-count="(\d+)"[^>]*>(\d+)</.exec(markup) ?? []

  if (shown === undefined || target === undefined || text === undefined) {
    throw new Error('The markup has no plates with a counter')
  }

  const stage: { plates?: FakePlates } = {}

  function fakePlates(shownSteps: string, count: FakeNode): FakePlates {
    const plates: FakePlates = {
      ...fakeNode({ 'data-shown': shownSteps }, ''),
      count,
      querySelector: (selector) => (selector === '[data-count]' ? count : null),
      cloneNode: () =>
        fakePlates(
          plates.getAttribute('data-shown') ?? '',
          fakeNode(Object.fromEntries(count.attributes), count.textContent),
        ),
      replaceWith: (next) => {
        stage.plates = next
      },
    }

    return plates
  }

  stage.plates = fakePlates(shown, fakeNode({ 'data-count': target }, text))

  const find = (selector: string) => {
    const found = selector === '[data-plates]' ? stage.plates : stage.plates?.querySelector(selector)

    if (found === undefined || found === null) {
      throw new Error(`The stage has no ${selector}`)
    }

    return found
  }

  return {
    end: { shown, count: text },
    current: () => ({ shown: stage.plates?.getAttribute('data-shown'), count: stage.plates?.count.textContent }),
    element: { querySelector: find } as unknown as HTMLElement,
    find,
  }
}

/**
 * A timeline that runs every step at once and records the chapters.
 */
function instantTimeline(find: (selector: string) => FakeNode, chapters: number[]) {
  return {
    $: find,
    wait: async () => {},
    chapter: (index: number) => {
      chapters.push(index)
    },
  } as unknown as SceneTimeline
}

describe('the hero scene on the plates the server renders', () => {
  const markup = renderToStaticMarkup(<ButtonPlates changed={312} allowed={20} />)

  it('renders every step and the whole count as its end state', () => {
    expect(stageFrom(markup).end).toEqual({ shown: 'baseline snapshot ink change mark done', count: '312' })
  })

  it('resets to the start state: no step shown, and the counter at 0', () => {
    const stage = stageFrom(markup)

    heroScene.reset(stage.element)

    expect(stage.current()).toEqual({ shown: '', count: '0' })
  })

  it("plays from the start state to exactly the server's end state, in F's three chapters", async () => {
    const stage = stageFrom(markup)
    const chapters: number[] = []

    heroScene.reset(stage.element)
    await heroScene.run(instantTimeline(stage.find, chapters))

    expect(stage.current()).toEqual(stage.end)
    expect(chapters).toEqual([0, 1, 2])
  })
})
