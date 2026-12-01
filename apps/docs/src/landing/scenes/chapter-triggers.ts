/**
 * Buttons outside a scene's controls that play one of its chapters, such as a step in a list beside the stage. The
 * server renders each as a `<button>` with `data-scene-chapter`, the chapter's place from 0, and `aria-controls`
 * listing the stage. the app's site.css hides them until the controls mark them `data-scene-ready`: without JavaScript,
 * or while the scene's script failed, they would do nothing.
 */

/**
 * A stretch of the page, from its top to its bottom, in viewport pixels.
 * @public
 */
export interface Stretch {
  /**
   * Its top.
   */
  top: number
  /**
   * Its bottom.
   */
  bottom: number
}

/**
 * How far from the view's edges a revealed stage and its controls sit.
 */
const revealMargin = 16

/**
 * The chapter buttons on the page that control the stage with the id given. `aria-controls` holds a list of ids.
 */
export function chapterTriggersOf(root: ParentNode, stage: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`[data-scene-chapter][aria-controls~="${stage}"]`)]
}

/**
 * How far to scroll the page down, or up when negative, so that `box` sits whole in `view`, `margin` from its edge:
 * none when it is in view already, and to its top when it is above the view or taller than it.
 */
export function scrollToShow(box: Stretch, view: Stretch, margin: number): number {
  if (box.top >= view.top && box.bottom <= view.bottom) {
    return 0
  }

  if (box.bottom - box.top > view.bottom - view.top - 2 * margin || box.top < view.top) {
    return box.top - view.top - margin
  }

  return box.bottom - view.bottom + margin
}

/**
 * When the focus is in one of `from`, which are about to hide, moves it to `to`, which takes it from script only.
 */
export function rescueFocus(from: readonly Element[], to: HTMLElement) {
  const focused = to.ownerDocument.activeElement

  if (focused === null || !from.some((element) => element === focused || element.contains(focused))) {
    return
  }

  to.tabIndex = -1
  to.focus()
}

/**
 * The page the chapter buttons work in: what they scroll, and how.
 * @public
 */
export interface TriggerPage {
  /**
   * The part of the viewport the page shows, below a header bar that covers its top.
   */
  view(): Stretch
  /**
   * Scrolls the page down by `delta` pixels, or up when negative.
   */
  scroll(delta: number): void
}

/**
 * The browser's page: the viewport below `<html>`'s `scroll-padding-top`, which the header bar sets, scrolled smoothly
 * unless the reader asked for reduced motion.
 * @public
 */
export function browserTriggerPage(): TriggerPage {
  return {
    view: () => ({
      top: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0,
      bottom: innerHeight,
    }),
    scroll(delta) {
      scrollBy({ top: delta, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    },
  }
}

/**
 * What a scene's controls hand the chapter buttons.
 * @public
 */
export interface TriggerControls {
  /**
   * The id of the stage the buttons control.
   */
  stage: string
  /**
   * The controls' group, which follows the stage, once it is rendered.
   */
  group(): HTMLElement | null
  /**
   * The controls' main button, which takes the focus after a press, once it is rendered.
   */
  main(): HTMLElement | null
  /**
   * Plays a chapter, or under reduced motion shows its end.
   */
  choose(chapter: number): void
}

/**
 * The chapter buttons of a stage, wired up.
 * @public
 */
export interface ChapterTriggers {
  /**
   * Shows the buttons when the controls work, `ready`, and marks the one whose chapter plays, `playing` (-1 for none),
   * with `aria-current="step"`. When they hide, the focus of the controls or of a button moves to the stage.
   */
  update(playing: number, ready: boolean): void
  /**
   * Stops listening to the buttons.
   */
  dispose(): void
}

/**
 * Wires up the chapter buttons outside a scene's controls. A press plays its chapter, then scrolls the stage and the
 * controls into view together, as on phones, where they sit under the steps, and moves the focus to the controls'
 * main button without scrolling again, so the keyboard carries on from the scene that now plays.
 * @public
 */
export function attachChapterTriggers(
  root: Document,
  controls: TriggerControls,
  page: TriggerPage = browserTriggerPage(),
): ChapterTriggers {
  const triggers = chapterTriggersOf(root, controls.stage)

  const onClick = (event: Event) => {
    const stage = root.getElementById(controls.stage)
    const group = controls.group()

    controls.choose(Number((event.currentTarget as HTMLElement).getAttribute('data-scene-chapter')))

    if (stage === null || group === null) {
      return
    }

    const box = { top: stage.getBoundingClientRect().top, bottom: group.getBoundingClientRect().bottom }
    const delta = scrollToShow(box, page.view(), revealMargin)

    if (delta !== 0) {
      page.scroll(delta)
    }

    controls.main()?.focus({ preventScroll: true })
  }

  for (const trigger of triggers) {
    trigger.addEventListener('click', onClick)
  }

  return {
    update(playing, ready) {
      const stage = root.getElementById(controls.stage)
      const group = controls.group()

      if (!ready && stage !== null) {
        rescueFocus([...(group === null ? [] : [group]), ...triggers], stage)
      }

      for (const trigger of triggers) {
        trigger.toggleAttribute('data-scene-ready', ready)

        if (Number(trigger.getAttribute('data-scene-chapter')) === playing) {
          trigger.setAttribute('aria-current', 'step')
        } else {
          trigger.removeAttribute('aria-current')
        }
      }
    },
    dispose() {
      for (const trigger of triggers) {
        trigger.removeEventListener('click', onClick)
      }
    },
  }
}
