import { commandsFor } from '@visual-check/design-system/package-manager'
import { defineScene } from '@/landing/scenes/runtime/define-scene'
import { spin } from '@/landing/scenes/runtime/live-spinner'

/**
 * A line of output the scene hasn't printed yet: the picture hides it in place.
 */
const pending = 'data-pending'

/**
 * Moves the session so that its first `shown` lines show, the last of them at the screen's bottom once they fill it:
 * the session's lines sit at the screen's bottom, so it moves down by the lines under the last one shown.
 */
function scrollTo(stage: Element, shown: number) {
  const screen = stage.querySelector('[data-screen]')
  const session = stage.querySelector<HTMLElement>('[data-session]')

  if (screen === null || session === null) {
    return
  }

  const rows = Number(screen.getAttribute('data-rows'))
  const below = session.querySelectorAll('[data-line]').length - Math.max(shown, rows)

  if (below > 0) {
    session.style.transform = `translateY(${below}lh)`
  } else {
    session.removeAttribute('style')
  }
}

/**
 * The terminal's scene (`CheckTerminal`), prototype F's, with its timings: it types the check script in every package
 * manager's form at once, prints visual-check's first line, runs the live reporter's spinner up to the run's snapshot
 * count while it prints each failure above it once as many snapshots are done as when the real run printed it, then
 * prints the end block line by line, the session moving up as a terminal scrolls. It has one chapter, as in F.
 * @public
 */
const terminalScene = defineScene({
  reset(stage) {
    for (const form of stage.querySelectorAll('[data-command] [data-pm-variant]')) {
      form.replaceChildren()
    }

    for (const line of stage.querySelectorAll('[data-line]')) {
      if (line.querySelector('[data-command]') === null) {
        line.setAttribute(pending, '')
      }
    }

    stage.querySelector<HTMLElement>('[data-spinner]')?.style.setProperty('--printed', '0')
    scrollTo(stage, 1)
  },
  async run(t) {
    const spinner = t.$('[data-spinner]')
    const failures = t.$$('[data-failure]')
    const printedAt = (spinner.getAttribute('data-printed-at') ?? '').split(' ').map(Number)
    let shown = 1

    t.chapter(0)
    await t.type('[data-command]', commandsFor('check'))
    await t.wait(380)
    t.$(`[data-line][${pending}]`).removeAttribute(pending)
    shown += 1

    let printed = 0

    spinner.setAttribute('data-spinning', '')
    scrollTo(t.stage, shown + 1)
    await spin(t, spinner, (done) => {
      for (; printed < failures.length && done >= (printedAt[printed] ?? 0); printed++) {
        failures[printed]?.removeAttribute(pending)
        shown += 1
        spinner.style.setProperty('--printed', String(printed + 1))
        scrollTo(t.stage, shown + 1)
      }
    })
    spinner.removeAttribute('data-spinning')
    spinner.removeAttribute('style')

    for (const line of t.$$(`[${pending}]`)) {
      line.removeAttribute(pending)
      shown += 1
      scrollTo(t.stage, shown)
      await t.wait(110)
    }
  },
})

export default terminalScene
