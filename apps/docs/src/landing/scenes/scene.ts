// The timeline a demo scene plays on: prototype F's `VCProto.scene` (shared/proto-kit.js), in TypeScript. The server
// renders a scene's stage in its end state; the scene puts it in its start state (`reset`) and plays it (`run`).

/**
 * A scene's playback: `idle` until it first plays, `playing`, `paused`, and `ended` once it has run to the end. It
 * never loops.
 * @public
 */
export type ScenePlayback = 'idle' | 'playing' | 'paused' | 'ended'

/**
 * Where a scene is, for its controls.
 * @public
 */
export interface SceneSnapshot {
  /**
   * The playback.
   */
  playback: ScenePlayback
  /**
   * The chapter the scene is in, from 0, or -1 before its first.
   */
  chapter: number
  /**
   * Whether it has been played or jumped into: from then on the controls offer a replay.
   */
  played: boolean
  /**
   * Whether the stage waits in its start state, rewound for its first play. Otherwise, while nothing plays, it shows an
   * end state: the server's, or where the last run or jump without motion ended.
   */
  rewound: boolean
}

/**
 * What a scene's `run` plays with. Every step first checks that its run is still the current one, so a replay, a jump
 * or an unmount stops the old run at its next step.
 * @public
 */
export interface SceneTimeline {
  /**
   * The stage the scene plays on.
   */
  readonly stage: HTMLElement
  /**
   * The first element in the stage that matches the selector. Throws when there is none: the markup and the script
   * disagree.
   */
  $<E extends Element = HTMLElement>(selector: string): E
  /**
   * Every element in the stage that matches the selector.
   */
  $$<E extends Element = HTMLElement>(selector: string): E[]
  /**
   * Waits, and while the scene is paused, waits longer. When jumping to a chapter, waits before it take no time.
   */
  wait(ms: number): Promise<void>
  /**
   * Types the text at the end of the element, one character every `msPerChar`, into a Text node, with `data-typing` on
   * the element meanwhile: the app's site.css draws the caret as its end border, so nothing moves. Given one text per
   * package manager, such as `commandsFor('check')`, it types each into the element's `data-pm-variant` span for it at
   * once (`PackageManagerCommand`), so the reader's package manager shows, and still does after they choose another.
   */
  type(target: Element | string, text: string | Readonly<Record<string, string>>, msPerChar?: number): Promise<void>
  /**
   * Appends the markup to the element and returns the last element it added.
   */
  add(parent: Element | string, html: string): Element
  /**
   * Appends each piece of markup in turn, `gapMs` apart.
   */
  lines(parent: Element | string, htmls: readonly string[], gapMs?: number): Promise<void>
  /**
   * Marks the start of a chapter, from 0. The controls show it as current, and a jump plays at normal speed from
   * here.
   */
  chapter(index: number): void
}

/**
 * A demo scene: the script of one stage, loaded as its own chunk.
 * @public
 */
export interface Scene {
  /**
   * Puts the stage, which holds the server-rendered end state, in its start state.
   */
  reset(stage: HTMLElement): void
  /**
   * Plays the scene from its start state to its end state.
   */
  run(timeline: SceneTimeline): Promise<void>
  /**
   * After a `show`, which ran at once to the end of a chapter, arranges the stage to show that chapter best, such as a
   * terminal scrolled back to the chapter's first line. Optional.
   */
  settle?(stage: HTMLElement, chapter: number): void
}

/**
 * Plays one scene on its stage. Its methods do nothing in a playback they don't apply to.
 * @public
 */
export interface SceneController {
  /**
   * Where the scene is.
   */
  readonly snapshot: SceneSnapshot
  /**
   * Puts the stage in its start state without playing, so it can play when it comes into view.
   */
  rewind(): void
  /**
   * Plays from the start: a replay when it has played before.
   */
  play(): void
  /**
   * Pauses a playing scene.
   */
  pause(): void
  /**
   * Resumes a paused scene.
   */
  resume(): void
  /**
   * Plays from the start of a chapter: runs the chapters before it at once, then plays at normal speed.
   */
  jump(chapter: number): void
  /**
   * Shows the end of a chapter without motion, for reduced motion: runs the scene at once up to the next chapter, then
   * lets the scene settle the stage on it (`Scene.settle`).
   */
  show(chapter: number): void
  /**
   * Stops the run for good, as on unmount, and puts the end state back.
   */
  stop(): void
}

/**
 * Typing speed: 32 characters a second, as in prototype F.
 */
const typingMsPerChar = 1000 / 32

/**
 * The gap between lines that `lines` adds, unless given.
 */
const lineGapMs = 120

/**
 * Waits run in steps of at most this long, so a pause holds the scene within a step.
 */
const waitStepMs = 40

/**
 * Each stage's end state as the server rendered it, kept from the first controller on, so a later one (after Fast
 * Refresh, or new props) never takes a half-played stage for the end state.
 */
const endStates = new WeakMap<HTMLElement, string>()

/**
 * The end state of a stage, read the first time it is asked for.
 */
function endStateOf(stage: HTMLElement): string {
  const known = endStates.get(stage)

  if (known !== undefined) {
    return known
  }

  endStates.set(stage, stage.innerHTML)

  return stage.innerHTML
}

/**
 * Adds text at the end of an element, to its last Text node when it has one, so typing grows one node instead of
 * replacing the element's content each time.
 */
function appendText(element: Element, text: string) {
  const last = element.lastChild

  // 3 is Node.TEXT_NODE.
  if (last !== null && last.nodeType === 3) {
    ;(last as CharacterData).appendData(text)
  } else {
    element.append(text)
  }
}

/**
 * One element `type` types into, and its characters.
 */
interface TypingPart {
  /**
   * The element.
   */
  element: Element
  /**
   * The characters, by code point.
   */
  characters: string[]
}

/**
 * What `type` types where: the text into the element, or each package manager's form into the element's span for it.
 */
function typingParts(element: Element, text: string | Readonly<Record<string, string>>): TypingPart[] {
  if (typeof text === 'string') {
    return [{ element, characters: [...text] }]
  }

  return Object.entries(text).map(([variant, form]) => {
    const span = element.querySelector(`[data-pm-variant="${variant}"]`)

    if (span === null) {
      throw new Error(
        `The element has no span for ${variant}: type a per-package-manager text into a PackageManagerCommand`,
      )
    }

    return { element: span, characters: [...form] }
  })
}

/**
 * Thrown by a step of a run that is no longer current. The controller swallows it.
 */
const superseded = new Error('A newer run of the scene replaced this one')

/**
 * Thrown by `chapter` when a `show` has reached the chapter after the one it shows. The run ends there.
 */
const shownEnough = new Error('The scene reached the chapter after the one it shows')

/**
 * How a run plays.
 */
interface RunOptions {
  /**
   * Runs at once until this chapter starts, then at normal speed: a jump.
   */
  fastForwardTo?: number
  /**
   * Runs at once and stops when the chapter after this one starts: a `show`.
   */
  stopAfter?: number
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Takes control of a stage whose markup is its end state, as the server rendered it. Each run starts from that markup:
 * it is put back, then `scene.reset` turns it into the start state. `onChange` gets every new snapshot. While the
 * scene plays, the stage has `aria-busy`, so assistive technology waits for it to settle instead of hearing each
 * frame.
 * @public
 */
export function createSceneController(
  stage: HTMLElement,
  scene: Scene,
  onChange: (snapshot: SceneSnapshot) => void,
): SceneController {
  const endMarkup = endStateOf(stage)
  let snapshot: SceneSnapshot = { playback: 'idle', chapter: -1, played: false, rewound: false }
  let currentRun = 0
  let paused = false
  let waitingForResume: (() => void)[] = []
  // Whether the stage shows its end state.
  let atEnd = stage.innerHTML === endMarkup
  // Whether the stage is in its start state and nothing has played on it since.
  let rewound = false

  function update(change: Partial<Omit<SceneSnapshot, 'rewound'>>) {
    snapshot = { ...snapshot, ...change, rewound }

    if (snapshot.playback === 'playing') {
      stage.setAttribute('aria-busy', 'true')
    } else {
      stage.removeAttribute('aria-busy')
    }

    onChange(snapshot)
  }

  function wakeWaiting() {
    const waiting = waitingForResume

    waitingForResume = []

    for (const resume of waiting) {
      resume()
    }
  }

  function toStartState() {
    if (!atEnd) {
      stage.innerHTML = endMarkup
    }

    // Before the reset, so a reset that throws halfway is undone.
    atEnd = false
    scene.reset(stage)
  }

  function toEndState() {
    if (!atEnd) {
      stage.innerHTML = endMarkup
      atEnd = true
    }
  }

  /**
   * Makes the browser compute the stage's styles now, so the changes after it start their CSS transitions from what
   * is on screen. Without it, a reset and the first step of a run land in one style computation, and that step's
   * motion never plays.
   */
  function flushStyles() {
    stage.getBoundingClientRect()
  }

  function timelineFor(run: number, options: RunOptions): SceneTimeline {
    const fastForwardTo = options.fastForwardTo ?? -1
    const stopAfter = options.stopAfter ?? -1
    let instant = fastForwardTo >= 0 || stopAfter >= 0

    function check() {
      if (run !== currentRun) {
        throw superseded
      }
    }

    function find<E extends Element>(selector: string): E {
      const element = stage.querySelector<E>(selector)

      if (element === null) {
        throw new Error(`The scene's stage has no ${selector}`)
      }

      return element
    }

    function findAll<E extends Element>(selector: string): E[] {
      return [...stage.querySelectorAll<E>(selector)]
    }

    function resolve(target: Element | string): Element {
      return typeof target === 'string' ? find(target) : target
    }

    async function wait(ms: number) {
      check()

      if (instant) {
        return
      }

      let left = Math.max(0, ms)

      do {
        const step = Math.min(left, waitStepMs)

        if (step > 0) {
          await sleep(step)
          check()
        }

        left -= step

        while (paused) {
          await new Promise<void>((resume) => waitingForResume.push(resume))
          check()
        }
      } while (left > 0)
    }

    function add(parent: Element | string, html: string): Element {
      check()

      const element = resolve(parent)
      const lastBefore = element.lastElementChild

      element.insertAdjacentHTML('beforeend', html)

      const added = element.lastElementChild

      if (added === null || added === lastBefore) {
        throw new Error(`add() needs markup that ends with an element, not ${html}`)
      }

      return added
    }

    return {
      stage,
      $: find,
      $$: findAll,
      wait,
      async type(target, text, msPerChar = typingMsPerChar) {
        check()

        const element = resolve(target)
        const parts = typingParts(element, text)

        if (instant) {
          for (const part of parts) {
            appendText(part.element, part.characters.join(''))
          }

          return
        }

        for (const part of parts) {
          part.element.setAttribute('data-typing', '')
        }

        const length = Math.max(...parts.map((part) => part.characters.length))

        for (let index = 0; index < length; index++) {
          for (const { element: into, characters } of parts) {
            const character = characters[index]

            // A shorter form is done typing.
            if (character !== undefined) {
              appendText(into, character)
            }
          }

          await wait(msPerChar)
        }

        for (const part of parts) {
          part.element.removeAttribute('data-typing')
        }
      },
      add,
      async lines(parent, htmls, gapMs = lineGapMs) {
        for (const html of htmls) {
          add(parent, html)
          await wait(gapMs)
        }
      },
      chapter(index) {
        check()

        if (stopAfter >= 0 && index > stopAfter) {
          throw shownEnough
        }

        if (instant && fastForwardTo >= 0 && index >= fastForwardTo) {
          instant = false
          // The chapters before ran at once: the motion starts from where they left the stage.
          flushStyles()
        }

        update({ chapter: index })
      },
    }
  }

  // A broken script never leaves the stage half drawn: the page keeps its end state.
  function fail(error: unknown) {
    console.error(error)
    rewound = false
    toEndState()
    update({ playback: 'ended', chapter: -1 })
  }

  async function start(options: RunOptions) {
    const run = ++currentRun
    const showing = options.stopAfter !== undefined

    paused = false
    wakeWaiting()

    try {
      if (!rewound) {
        toStartState()
      }

      rewound = false

      // A `show` runs at once, so the controls see only its end.
      if (!showing) {
        update({ playback: 'playing', chapter: -1, played: true })
      }

      // A play animates from the start state. A jump does from its chapter, and a `show` never animates.
      if (options.fastForwardTo === undefined && !showing) {
        flushStyles()
      }

      await scene.run(timelineFor(run, options))
    } catch (error) {
      if (run !== currentRun) {
        return
      }

      if (error !== shownEnough) {
        fail(error)

        return
      }
    }

    end(run, options.stopAfter)
  }

  /**
   * Ends a run that is still the current one: after a `show`, the scene settles the stage on the chapter it showed.
   */
  function end(run: number, shown: number | undefined) {
    if (run !== currentRun) {
      return
    }

    if (shown !== undefined) {
      scene.settle?.(stage, shown)
    }

    update({ playback: 'ended' })
  }

  return {
    get snapshot() {
      return snapshot
    },
    rewind() {
      if (snapshot.playback !== 'idle' || rewound) {
        return
      }

      try {
        toStartState()
        rewound = true
        update({})
      } catch (error) {
        fail(error)
      }
    },
    play() {
      void start({})
    },
    pause() {
      if (snapshot.playback === 'playing') {
        paused = true
        update({ playback: 'paused' })
      }
    },
    resume() {
      if (snapshot.playback === 'paused') {
        paused = false
        update({ playback: 'playing' })
        wakeWaiting()
      }
    },
    jump(chapter) {
      void start({ fastForwardTo: chapter })
    },
    show(chapter) {
      void start({ stopAfter: chapter })
    },
    stop() {
      currentRun++
      paused = false
      wakeWaiting()
      rewound = false
      toEndState()
      stage.removeAttribute('aria-busy')
    },
  }
}
