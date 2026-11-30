import { commandsFor } from '@/design-system/package-manager'
import { defineScene } from './define-scene'

/**
 * The live reporter's spinner frames.
 */
const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'

/**
 * How many snapshots are done when each failure prints, as in prototype F.
 */
const failuresAt = [30, 72]

/**
 * The spinner counts this many snapshots a frame, a frame this long.
 */
const snapshotsPerFrame = 3
const frameMs = 52

/**
 * A line of output the scene hasn't printed yet: the picture hides it in place.
 */
const pending = 'data-pending'

/**
 * The terminal's scene (`CheckTerminal`), prototype F's, with its timings: it types the check script in every package
 * manager's form at once, prints visual-check's first line, runs the live reporter's spinner up to the run's snapshot
 * count while it prints each failure above it, then prints the end block line by line. It has one chapter, as in F.
 * @public
 */
const terminalScene = defineScene({
  reset(stage) {
    for (const form of stage.querySelectorAll('[data-command] [data-pm-variant]')) {
      form.replaceChildren()
    }

    for (const line of stage.querySelectorAll('[data-line]')) {
      line.setAttribute(pending, '')
    }

    stage.querySelector('[data-spinner]')?.setAttribute('data-printed', '0')
  },
  async run(t) {
    const spinner = t.$('[data-spinner]')
    const failures = t.$$('[data-failure]')
    const snapshots = Number(spinner.getAttribute('data-snapshots'))
    const workers = spinner.getAttribute('data-workers')
    const seconds = Number(spinner.getAttribute('data-seconds'))

    t.chapter(0)
    await t.type('[data-command]', commandsFor('check'))
    await t.wait(380)
    t.$('[data-line]').removeAttribute(pending)

    let printed = 0

    spinner.setAttribute('data-spinning', '')

    for (let done = 0, frame = 0; done <= snapshots; done += snapshotsPerFrame, frame++) {
      for (; printed < failures.length && done >= (failuresAt[printed] ?? 0); printed++) {
        failures[printed]?.removeAttribute(pending)
        spinner.setAttribute('data-printed', String(printed + 1))
      }

      spinner.textContent = `${frames[frame % frames.length]} ${done}/${snapshots} snapshots · ${workers} workers · ${((done / snapshots) * seconds).toFixed(1)}s`
      await t.wait(frameMs)
    }

    spinner.removeAttribute('data-spinning')
    spinner.textContent = ''

    for (const line of t.$$(`[${pending}]`)) {
      line.removeAttribute(pending)
      await t.wait(110)
    }
  },
})

export default terminalScene
