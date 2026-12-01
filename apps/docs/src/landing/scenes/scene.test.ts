// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineScene } from './define-scene'
import { createSceneController, type Scene, type SceneSnapshot, type SceneTimeline } from './scene'
import { stageWith } from './stage.fixture'

const endMarkup = '<p>end state</p>'

/**
 * A scene of three chapters, 100 ms each, that logs each step with the time it ran at.
 */
function threeChapters(log: string[]): Scene {
  const at = (step: string) => log.push(`${Date.now()} ${step}`)

  return defineScene({
    reset() {
      at('reset')
    },
    async run(t) {
      for (const chapter of [0, 1, 2]) {
        t.chapter(chapter)
        at(`chapter ${chapter}`)
        await t.wait(100)
      }

      at('end')
    },
  })
}

/**
 * A controller on a stage holding the markup, with every snapshot it reported.
 */
function control(scene: Scene, markup = endMarkup) {
  const { stage, markupWrites } = stageWith(markup)
  const snapshots: SceneSnapshot[] = []
  const controller = createSceneController(stage, scene, (snapshot) => snapshots.push(snapshot))

  return { stage, markupWrites, controller, snapshots }
}

/**
 * A scene that hands its timeline to the test and waits until the test lets it finish.
 */
function openScene() {
  let timeline: SceneTimeline | undefined
  let finish = () => {}
  const scene = defineScene({
    reset() {},
    run(t) {
      timeline = t

      return new Promise((resolve) => {
        finish = resolve
      })
    },
  })

  return {
    scene,
    timeline: () => {
      if (timeline === undefined) {
        throw new Error('The scene has not run')
      }

      return timeline
    },
    finish: () => finish(),
  }
}

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('createSceneController', () => {
  it('leaves the end state alone until asked to play, as under reduced motion', async () => {
    const log: string[] = []
    const { markupWrites, controller, snapshots } = control(threeChapters(log))

    await vi.advanceTimersByTimeAsync(5000)

    expect(log).toEqual([])
    expect(markupWrites).toEqual([])
    expect(controller.snapshot).toEqual({ playback: 'idle', chapter: -1, played: false, rewound: false })
    expect(snapshots).toEqual([])
  })

  it('plays from the start state, chapter by chapter, and ends without looping', async () => {
    const log: string[] = []
    const { stage, markupWrites, controller } = control(threeChapters(log))

    controller.play()
    expect(controller.snapshot).toEqual({ playback: 'playing', chapter: 0, played: true, rewound: false })
    expect(stage.getAttribute('aria-busy')).toBe('true')

    await vi.advanceTimersByTimeAsync(150)
    expect(controller.snapshot.chapter).toBe(1)

    await vi.advanceTimersByTimeAsync(10_000)

    expect(log).toEqual(['0 reset', '0 chapter 0', '100 chapter 1', '200 chapter 2', '300 end'])
    expect(controller.snapshot).toEqual({ playback: 'ended', chapter: 2, played: true, rewound: false })
    expect(stage.hasAttribute('aria-busy')).toBe(false)
    // The server's nodes are reset in place: nothing is written back on the first play.
    expect(markupWrites).toEqual([])
  })

  it('reports each change of playback and chapter', async () => {
    const { controller, snapshots } = control(threeChapters([]))

    controller.play()
    await vi.advanceTimersByTimeAsync(1000)

    expect(snapshots.map(({ playback, chapter }) => `${playback} ${chapter}`)).toEqual([
      'playing -1',
      'playing 0',
      'playing 1',
      'playing 2',
      'ended 2',
    ])
  })

  it('holds a paused scene within a step, and goes on from there when resumed', async () => {
    const log: string[] = []
    const { stage, controller } = control(threeChapters(log))

    controller.play()
    await vi.advanceTimersByTimeAsync(130)
    controller.pause()
    expect(controller.snapshot.playback).toBe('paused')
    expect(stage.hasAttribute('aria-busy')).toBe(false)

    await vi.advanceTimersByTimeAsync(5000)
    expect(log.at(-1)).toBe('100 chapter 1')
    expect(controller.snapshot.chapter).toBe(1)

    controller.resume()
    expect(controller.snapshot.playback).toBe('playing')
    expect(stage.getAttribute('aria-busy')).toBe('true')
    await vi.advanceTimersByTimeAsync(5000)

    expect(log.slice(-2)).toEqual(['5190 chapter 2', '5290 end'])
    expect(controller.snapshot.playback).toBe('ended')
  })

  it('ignores pause and resume when they do not apply', () => {
    const { controller, snapshots } = control(threeChapters([]))

    controller.pause()
    controller.resume()

    expect(snapshots).toEqual([])
  })

  it('replays from the restored end markup and drops the old run, even while paused', async () => {
    const log: string[] = []
    const { markupWrites, controller } = control(threeChapters(log))

    controller.play()
    await vi.advanceTimersByTimeAsync(150)
    controller.pause()
    controller.play()
    await vi.advanceTimersByTimeAsync(1000)

    expect(markupWrites).toEqual([endMarkup])
    expect(log).toEqual([
      '0 reset',
      '0 chapter 0',
      '100 chapter 1',
      '150 reset',
      '150 chapter 0',
      '250 chapter 1',
      '350 chapter 2',
      '450 end',
    ])
    expect(controller.snapshot).toEqual({ playback: 'ended', chapter: 2, played: true, rewound: false })
  })

  it('jumps to a chapter by running the ones before it at once, then plays at normal speed', async () => {
    const log: string[] = []
    const { controller } = control(threeChapters(log))

    controller.jump(2)
    await vi.advanceTimersByTimeAsync(0)
    expect(controller.snapshot).toEqual({ playback: 'playing', chapter: 2, played: true, rewound: false })

    await vi.advanceTimersByTimeAsync(1000)

    expect(log).toEqual(['0 reset', '0 chapter 0', '0 chapter 1', '0 chapter 2', '100 end'])
    expect(controller.snapshot.playback).toBe('ended')
  })

  it('shows the end of a chapter at once, without playing on', async () => {
    const log: string[] = []
    const { controller } = control(threeChapters(log))

    controller.show(1)
    await vi.advanceTimersByTimeAsync(1000)

    expect(log).toEqual(['0 reset', '0 chapter 0', '0 chapter 1'])
    expect(controller.snapshot).toEqual({ playback: 'ended', chapter: 1, played: false, rewound: false })
  })

  it('lets the scene settle the stage on the chapter it showed, also the last one, and never after a play', async () => {
    const settled: number[] = []
    const scene = { ...threeChapters([]), settle: (_stage: HTMLElement, chapter: number) => settled.push(chapter) }
    const { controller } = control(scene)

    controller.show(1)
    await vi.advanceTimersByTimeAsync(1000)
    controller.show(2)
    await vi.advanceTimersByTimeAsync(1000)
    controller.play()
    await vi.advanceTimersByTimeAsync(1000)

    expect(settled).toEqual([1, 2])
  })

  // Otherwise the reset and the first step land in one style computation, and the first motion never plays.
  it('has the browser compute the styles before a play, and where a jump starts playing, never for a show', async () => {
    const log: string[] = []
    const { stage, controller } = control(threeChapters(log))

    vi.spyOn(stage, 'getBoundingClientRect').mockImplementation(() => {
      log.push(`${Date.now()} styles`)

      return new DOMRect()
    })

    controller.play()
    await vi.advanceTimersByTimeAsync(1000)
    controller.jump(2)
    await vi.advanceTimersByTimeAsync(1000)
    controller.show(1)
    await vi.advanceTimersByTimeAsync(1000)

    expect(log).toEqual([
      '0 reset',
      '0 styles',
      '0 chapter 0',
      '100 chapter 1',
      '200 chapter 2',
      '300 end',
      '1000 reset',
      '1000 chapter 0',
      '1000 chapter 1',
      '1000 styles',
      '1000 chapter 2',
      '1100 end',
      '2000 reset',
      '2000 chapter 0',
      '2000 chapter 1',
    ])
  })

  it('rewinds to the start state once, and plays from there without resetting again', async () => {
    const log: string[] = []
    const { controller } = control(threeChapters(log))

    controller.rewind()
    controller.rewind()
    expect(log).toEqual(['0 reset'])
    expect(controller.snapshot).toEqual({ playback: 'idle', chapter: -1, played: false, rewound: true })

    await vi.advanceTimersByTimeAsync(500)
    controller.play()
    expect(controller.snapshot.rewound).toBe(false)
    await vi.advanceTimersByTimeAsync(1000)

    expect(log).toEqual(['0 reset', '500 chapter 0', '600 chapter 1', '700 chapter 2', '800 end'])
  })

  it('stops for good and puts the end state back', async () => {
    const log: string[] = []
    const { stage, markupWrites, controller } = control(threeChapters(log))

    controller.play()
    await vi.advanceTimersByTimeAsync(150)
    controller.stop()
    await vi.advanceTimersByTimeAsync(1000)

    expect(log).toEqual(['0 reset', '0 chapter 0', '100 chapter 1'])
    expect(markupWrites).toEqual([endMarkup])
    expect(stage.hasAttribute('aria-busy')).toBe(false)
  })

  it('undoes a reset that throws halfway', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const halfReset = defineScene({
      reset(stage) {
        stage.innerHTML = '<p>half reset</p>'

        throw new Error('The reset broke')
      },
      async run() {},
    })
    const { markupWrites, controller } = control(halfReset)

    controller.rewind()

    expect(error).toHaveBeenCalledWith(new Error('The reset broke'))
    expect(markupWrites).toEqual(['<p>half reset</p>', endMarkup])
    expect(controller.snapshot.playback).toBe('ended')
  })

  it("keeps a stage's first end state for a later controller on the same stage", async () => {
    const { stage, markupWrites } = stageWith(endMarkup)
    const first = createSceneController(stage, threeChapters([]), () => {})

    first.play()
    // The first controller is replaced mid-run, as by Fast Refresh, with the stage half played.
    stage.innerHTML = '<p>half played</p>'

    const second = createSceneController(stage, threeChapters([]), () => {})

    second.play()
    await vi.advanceTimersByTimeAsync(1000)

    expect(markupWrites).toEqual(['<p>half played</p>', endMarkup])
  })

  it('puts the end state back when the script fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = defineScene({
      reset() {},
      async run(t) {
        t.chapter(0)
        await t.wait(50)
        t.$('.missing')
      },
    })
    const { markupWrites, controller } = control(broken)

    controller.play()
    await vi.advanceTimersByTimeAsync(100)

    expect(error).toHaveBeenCalledWith(new Error("The scene's stage has no .missing"))
    expect(markupWrites).toEqual([endMarkup])
    expect(controller.snapshot).toEqual({ playback: 'ended', chapter: -1, played: true, rewound: false })
  })
})

describe('the timeline', () => {
  it('finds elements in the stage', async () => {
    const { scene, timeline } = openScene()
    const { stage, controller } = control(scene, '<span class="command"></span>')

    controller.play()
    await vi.advanceTimersByTimeAsync(0)

    const command = stage.querySelector('.command')

    expect(timeline().$('.command')).toBe(command)
    expect(timeline().$$('.command')).toEqual([command])
    expect(timeline().$$('.none')).toEqual([])
  })

  it('types one character at a time, marking the element as typing meanwhile', async () => {
    const { scene, timeline } = openScene()
    const { stage, controller } = control(scene, '<span class="command"></span>')
    const command = stage.querySelector('.command') as Element

    controller.play()
    await vi.advanceTimersByTimeAsync(0)

    const typed = timeline().type('.command', 'npx', 50)

    expect(command.textContent).toBe('n')
    expect(command.hasAttribute('data-typing')).toBe(true)
    await vi.advanceTimersByTimeAsync(50)
    expect(command.textContent).toBe('np')
    await vi.advanceTimersByTimeAsync(100)
    await typed

    expect(command.textContent).toBe('npx')
    expect(command.hasAttribute('data-typing')).toBe(false)
    // One Text node grows: the element's content is never replaced.
    expect(command.childNodes).toHaveLength(1)
  })

  it("types each package manager's form into its span at once", async () => {
    const { scene, timeline } = openScene()
    const { stage, controller } = control(
      scene,
      '<span class="command"><span data-pm-variant="npm"></span><span data-pm-variant="pnpm"></span><span data-pm-variant="bun"></span></span>',
    )
    const form = (variant: string) => stage.querySelector(`[data-pm-variant="${variant}"]`) as Element
    const forms = { npm: form('npm'), pnpm: form('pnpm'), bun: form('bun') }

    controller.play()
    await vi.advanceTimersByTimeAsync(0)

    const typed = timeline().type('.command', { npm: 'npm run a', pnpm: 'pnpm a', bun: 'bun run a' }, 10)

    expect([forms.npm.textContent, forms.pnpm.textContent, forms.bun.textContent]).toEqual(['n', 'p', 'b'])
    expect(forms.pnpm.hasAttribute('data-typing')).toBe(true)
    await vi.advanceTimersByTimeAsync(60)
    expect([forms.npm.textContent, forms.pnpm.textContent]).toEqual(['npm run', 'pnpm a'])
    await vi.advanceTimersByTimeAsync(100)
    await typed

    expect([forms.npm.textContent, forms.pnpm.textContent, forms.bun.textContent]).toEqual([
      'npm run a',
      'pnpm a',
      'bun run a',
    ])
    expect(forms.pnpm.hasAttribute('data-typing')).toBe(false)
    await expect(timeline().type('.command', { yarn: 'yarn a' })).rejects.toThrow('no span for yarn')
  })

  it('types at once while jumping to a later chapter', async () => {
    const scene = defineScene({
      reset() {},
      async run(t) {
        t.chapter(0)
        await t.type('.command', 'npx visual-check test')
        t.chapter(1)
        await t.wait(1000)
      },
    })
    const { stage, controller } = control(scene, '<span class="command"></span>')

    controller.jump(1)
    await vi.advanceTimersByTimeAsync(0)

    const command = stage.querySelector('.command')

    expect(command?.textContent).toBe('npx visual-check test')
    expect(command?.hasAttribute('data-typing')).toBe(false)
    expect(controller.snapshot.chapter).toBe(1)
  })

  it('adds markup and returns the element it added', async () => {
    const { scene, timeline } = openScene()
    const { stage, controller } = control(scene, '<div class="output"></div>')

    controller.play()
    await vi.advanceTimersByTimeAsync(0)

    const line = timeline().add('.output', '<span>106 passed</span>')

    expect(stage.querySelector('.output')?.innerHTML).toBe('<span>106 passed</span>')
    expect(line.outerHTML).toBe('<span>106 passed</span>')
    expect(() => timeline().add('.output', 'text only')).toThrow('add() needs markup that ends with an element')
  })

  it('adds lines one gap apart', async () => {
    const { scene, timeline } = openScene()
    const { stage, controller } = control(scene, '<div class="output"></div>')
    const output = () => stage.querySelector('.output')?.innerHTML

    controller.play()
    await vi.advanceTimersByTimeAsync(0)

    const done = timeline().lines('.output', ['<b>1</b>', '<b>2</b>', '<b>3</b>'], 200)

    expect(output()).toBe('<b>1</b>')
    await vi.advanceTimersByTimeAsync(200)
    expect(output()).toBe('<b>1</b><b>2</b>')
    await vi.advanceTimersByTimeAsync(400)
    await done

    expect(output()).toBe('<b>1</b><b>2</b><b>3</b>')
  })

  it("stops an old run's steps once another run has started", async () => {
    const { scene, timeline, finish } = openScene()
    const { stage, controller } = control(scene, '<div class="output"></div>')

    controller.play()
    await vi.advanceTimersByTimeAsync(0)

    const old = timeline()

    controller.play()
    await vi.advanceTimersByTimeAsync(0)

    expect(() => old.add('.output', '<b>late</b>')).toThrow()
    expect(() => old.chapter(1)).toThrow()
    await expect(old.wait(10)).rejects.toThrow()
    expect(stage.querySelector('.output')?.innerHTML).toBe('')

    finish()
    await vi.advanceTimersByTimeAsync(0)
    expect(controller.snapshot.playback).toBe('ended')
  })
})
