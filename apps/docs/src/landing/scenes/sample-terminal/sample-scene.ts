import { commandsFor } from '@visual-check/design-system/package-manager'
import { defineScene } from '@/landing/scenes/runtime/define-scene'

/**
 * The sample terminal's script (`SampleTerminal`): it types the `visual:check` script in every package manager's form
 * at once, prints the result, then the report's path, a chapter each. Its markup for the two lines matches the
 * server's.
 * @public
 */
export default defineScene({
  reset(stage) {
    for (const form of stage.querySelectorAll('[data-command] [data-pm-variant]')) {
      form.replaceChildren()
    }

    for (const line of stage.querySelectorAll('[data-output]')) {
      line.remove()
    }
  },
  async run(t) {
    t.chapter(0)
    await t.wait(400)
    await t.type('[data-command]', commandsFor('check'))
    await t.wait(600)
    t.chapter(1)
    t.add(
      '[data-lines]',
      '<span data-output="">106 passed · <span class="text-code-magenta">2 differs</span> · 11.4s</span>',
    )
    await t.wait(900)
    t.chapter(2)
    await t.lines(
      '[data-lines]',
      ['<span data-output="" class="text-code-muted">Report: .visual-check/report/report.json</span>'],
      0,
    )
  },
})
