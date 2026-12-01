import { defineScene } from '@/landing/scenes/runtime/define-scene'

/**
 * A step of the chat: a message, a tool call or a line of a tool's output, in the order the scene shows them.
 */
const stepSelector = '[data-step]'

/**
 * A step the scene hasn't shown yet: the picture hides it in place.
 */
const pending = 'data-pending'

/**
 * How long after the step before it each step after the reader's message shows, as in prototype F: the agent's
 * answer, its edit, the runner's call, the runner's two lines, then the report.
 */
const gapsMs = [600, 500, 700, 900, 800, 500]

/**
 * Typing speed in the field: 48 characters a second, as in prototype F.
 */
const typingMsPerChar = 1000 / 48

/**
 * The agent scene (`AgentChat`), prototype F's, with its timings: the reader types the request into the field and
 * sends it, the agent answers, edits the stylesheet, runs the skill's runner script, whose lines print in turn, then
 * reports the run. It has one chapter, as in F.
 * @public
 */
const agentScene = defineScene({
  reset(stage) {
    for (const step of stage.querySelectorAll(stepSelector)) {
      step.setAttribute(pending, '')
    }
  },
  async run(t) {
    const [request, ...replies] = t.$$(stepSelector)
    const field = t.$('[data-field]')

    if (request === undefined || replies.length !== gapsMs.length) {
      throw new Error(`The agent scene needs the request and ${gapsMs.length} steps after it`)
    }

    t.chapter(0)
    await t.wait(300)
    await t.type(field, t.$('[data-ask]').textContent ?? '', typingMsPerChar)
    await t.wait(250)
    field.replaceChildren()
    request.removeAttribute(pending)

    for (const [index, step] of replies.entries()) {
      await t.wait(gapsMs[index] ?? 0)
      step.removeAttribute(pending)
    }
  },
})

export default agentScene
