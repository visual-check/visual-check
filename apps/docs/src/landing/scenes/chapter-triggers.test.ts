// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  attachChapterTriggers,
  browserTriggerPage,
  chapterTriggersOf,
  rescueFocus,
  scrollToShow,
  type TriggerPage,
} from './chapter-triggers'

beforeEach(() => {
  document.body.innerHTML = `
    <button type="button" data-scene-chapter="0" aria-controls="stage">Play init</button>
    <button type="button" data-scene-chapter="1" aria-controls="notes stage">Play update</button>
    <button type="button" data-scene-chapter="0" aria-controls="other-stage">Play another</button>
    <button type="button" aria-controls="stage">Play</button>
    <figure id="stage" aria-label="A terminal"></figure>
    <fieldset id="controls"><button type="button" id="main">Pause demo</button></fieldset>
  `
})

const byId = (id: string) => document.getElementById(id) as HTMLElement

const triggers = () => chapterTriggersOf(document, 'stage')

const states = () =>
  triggers().map((trigger) => ({
    ready: trigger.hasAttribute('data-scene-ready'),
    current: trigger.getAttribute('aria-current'),
  }))

/**
 * Gives an element a box in the viewport, from `top` to `bottom`.
 */
function placeAt(element: Element, top: number, bottom: number) {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, top, 100, bottom - top))
}

/**
 * The chapter buttons of the stage, wired up to controls that record the chapters chosen, on a phone's page whose
 * header bar covers its top 48 pixels.
 */
function attach() {
  const chosen: number[] = []
  const scroll = vi.fn()
  const page: TriggerPage = { view: () => ({ top: 48, bottom: 812 }), scroll }
  const attached = attachChapterTriggers(
    document,
    {
      stage: 'stage',
      group: () => byId('controls'),
      main: () => byId('main'),
      choose: (chapter) => chosen.push(chapter),
    },
    page,
  )

  return { attached, chosen, scroll }
}

describe('chapter buttons outside the controls', () => {
  it("finds the ones whose aria-controls lists the stage, in the page's order", () => {
    expect(triggers().map((trigger) => trigger.textContent)).toEqual(['Play init', 'Play update'])
  })

  it('stay hidden until the controls run, then show, and mark the chapter playing as the current step', () => {
    const { attached } = attach()

    attached.update(-1, false)

    expect(states()).toEqual([
      { ready: false, current: null },
      { ready: false, current: null },
    ])

    attached.update(1, true)

    expect(states()).toEqual([
      { ready: true, current: null },
      { ready: true, current: 'step' },
    ])

    // Ended: no chapter plays.
    attached.update(-1, true)

    expect(states()).toEqual([
      { ready: true, current: null },
      { ready: true, current: null },
    ])
  })

  it('play their chapter, scroll the stage and the controls into view together, and focus the main button', () => {
    const { chosen, scroll } = attach()
    const focus = vi.spyOn(byId('main'), 'focus')

    placeAt(byId('stage'), 1200, 1620)
    placeAt(byId('controls'), 1632, 1672)
    triggers()[1]?.click()

    expect(chosen).toEqual([1])
    expect(scroll).toHaveBeenCalledWith(1672 - 812 + 16)
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    expect(document.activeElement).toBe(byId('main'))
  })

  it("don't scroll when the stage and the controls are in view, as beside the steps on a wide screen", () => {
    const { scroll } = attach()

    placeAt(byId('stage'), 200, 620)
    placeAt(byId('controls'), 632, 672)
    triggers()[0]?.click()

    expect(scroll).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(byId('main'))
  })

  it('hide when the scene fails, and hand the focus of a hiding button or control to the stage', () => {
    const { attached } = attach()

    attached.update(0, true)
    triggers()[1]?.focus()
    attached.update(-1, false)

    expect(document.activeElement).toBe(byId('stage'))
    expect(byId('stage').tabIndex).toBe(-1)
    expect(states().every(({ ready }) => !ready)).toBe(true)

    byId('main').focus()
    attached.update(-1, false)

    expect(document.activeElement).toBe(byId('stage'))
  })

  it('stop playing chapters once disposed', () => {
    const { attached, chosen } = attach()

    attached.dispose()
    triggers()[0]?.click()

    expect(chosen).toEqual([])
  })
})

describe('rescueFocus', () => {
  it('leaves the focus alone when it is elsewhere', () => {
    byId('main').blur()
    rescueFocus([byId('controls')], byId('stage'))

    expect(document.activeElement).toBe(document.body)
  })
})

describe('scrollToShow', () => {
  const view = { top: 48, bottom: 812 }

  it('scrolls nowhere when the box is in view', () => {
    expect(scrollToShow({ top: 100, bottom: 600 }, view, 16)).toBe(0)
  })

  it('scrolls down until the bottom of the box is in view', () => {
    expect(scrollToShow({ top: 1200, bottom: 1660 }, view, 16)).toBe(1660 - 812 + 16)
  })

  it('scrolls up to the top of the box when it is above the view, or taller than the view', () => {
    expect(scrollToShow({ top: -300, bottom: 160 }, view, 16)).toBe(-300 - 48 - 16)
    expect(scrollToShow({ top: 400, bottom: 1400 }, view, 16)).toBe(400 - 48 - 16)
  })
})

describe('browserTriggerPage', () => {
  it("views the window under the page's scroll padding, and scrolls the window", () => {
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
    const page = browserTriggerPage()

    page.scroll(120)

    expect(page.view()).toEqual({ top: 0, bottom: innerHeight })
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ top: 120 }))
  })
})
