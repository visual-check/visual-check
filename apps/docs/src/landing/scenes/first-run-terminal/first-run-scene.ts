import { commandsFor } from '@visual-check/design-system/package-manager'
import { firstRunBaselines } from '@/landing/data/first-run-baselines'
import { defineScene } from '@/landing/scenes/runtime/define-scene'
import { spin } from '@/landing/scenes/runtime/live-spinner'
import type { SceneTimeline } from '@/landing/scenes/runtime/scene'
import { showVariant } from '@/landing/scenes/runtime/variants'
import {
  type FirstRunChapter,
  firstRunChapters,
  type SetupStepState,
  setupDurationOf,
  setupStepGlyphs,
} from './first-run-steps'

/**
 * A line the scene hasn't printed yet: the picture hides it in place.
 */
const pending = 'data-pending'

/**
 * Marks the lines the scene adds to the update script's output, which the markup leaves out, as the end state shows
 * only the last of them.
 */
const added = 'data-added'

/**
 * The spinner frames of a running setup step.
 */
const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'

/**
 * How long each setup step runs in the scene, in init's order.
 */
const setupStepMs = [300, 800, 700, 900, 1100, 300]

/**
 * How long a frame of a running setup step's spinner lasts.
 */
const setupFrameMs = 80

/**
 * The selector of a chapter's lines.
 */
function linesSelector(chapter: FirstRunChapter): string {
  return `[data-chapter="${chapter}"] [data-line]`
}

/**
 * Finds an element in the stage, and throws when there is none: the markup and the script disagree.
 */
function find<E extends Element = HTMLElement>(stage: ParentNode, selector: string): E {
  const element = stage.querySelector<E>(selector)

  if (element === null) {
    throw new Error(`The first-run scene's stage has no ${selector}`)
  }

  return element
}

/**
 * How many lines the screen shows: as many as fit its laid-out height, which is less on phones, or where nothing is
 * laid out, the picture's `data-rows`.
 */
function rowsOf(stage: Element): number {
  const screen = find(stage, '[data-screen]')
  const shown = Math.round(screen.clientHeight / Number.parseFloat(getComputedStyle(screen).lineHeight))

  return shown > 0 ? shown : Number(screen.getAttribute('data-rows'))
}

/**
 * Scrolls the session so its line `printed` lines in is the screen's last, or, while the session is shorter than the
 * screen, so its first line is the screen's first. The picture keeps the session at the screen's bottom, so this moves
 * it down by the lines after that one: none once the last line is printed, which is the end state.
 */
function scrollTo(stage: Element, printed: number) {
  const session = find(stage, '[data-session]')
  const rows = rowsOf(stage)
  const below = session.querySelectorAll('[data-line]').length - Math.max(printed, rows)

  if (below > 0) {
    session.style.transform = `translateY(${below}lh)`
  } else {
    session.removeAttribute('style')
  }
}

/**
 * Where a line is in the session, from 0.
 */
function placeOf(stage: Element, line: Element): number {
  return [...stage.querySelectorAll('[data-line]')].indexOf(line)
}

/**
 * Prints a line: shows it, and scrolls the session to it.
 */
function print(stage: Element, line: Element) {
  line.removeAttribute(pending)
  scrollTo(stage, placeOf(stage, line) + 1)
}

/**
 * Prints each line in turn, `gapMs` apart.
 */
async function printEach(t: SceneTimeline, lines: Iterable<Element>, gapMs: number) {
  for (const line of lines) {
    print(t.stage, line)
    await t.wait(gapMs)
  }
}

/**
 * Adds a line for each baseline the update script writes before the first one the markup holds, waiting to print.
 */
function addEarlierBaselines(stage: Element) {
  const first = stage.querySelector('[data-baseline]')
  const id = first?.getAttribute('data-baseline') ?? ''
  const shownFrom = firstRunBaselines.indexOf(id)

  if (first === null || shownFrom < 0) {
    throw new Error("The first-run scene's update output has no baseline from its list of baselines")
  }

  // The words before the first baseline's key, such as `written packages/design-system/.visual-check/baselines/`.
  const lead = (first.textContent ?? '').slice(0, -`${id}.png`.length)

  first.insertAdjacentHTML(
    'beforebegin',
    firstRunBaselines
      .slice(0, shownFrom)
      .map((key) => `<span data-line="" class="block" ${pending}="" ${added}="">${lead}${key}.png</span>`)
      .join(''),
  )
}

/**
 * Sets a setup step's state: its `data-state`, which the picture colours, and its glyph.
 */
function setStep(step: Element, state: SetupStepState) {
  step.setAttribute('data-state', state)
  find(step, '[data-glyph]').textContent = setupStepGlyphs[state]
}

/**
 * Sets the setup bar to `done` steps of `total`, `tenths` of a second in.
 */
function setBar(bar: Element, done: number, total: number, tenths: number) {
  const filled = Math.round((done / total) * 20)

  find(bar, '[data-filled]').textContent = '━'.repeat(filled)
  find(bar, '[data-empty]').textContent = '─'.repeat(20 - filled)
  find(bar, '[data-count]').textContent = `${done}/${total}`
  find(bar, '[data-elapsed]').textContent = ` · ${setupDurationOf(tenths)}`
}

/**
 * Runs one setup step: its spinner turns and its time counts up to the step's, with the bar's, and its command, if it
 * has one, shows under it while the steps below move down a line. Then it is done.
 */
async function runSetupStep(t: SceneTimeline, steps: HTMLElement[], index: number, before: number) {
  const step = steps[index]

  if (step === undefined) {
    throw new Error(`The first-run scene's init has no setup step ${index}`)
  }

  const bar = t.$('[data-setup-bar]')
  const command = t.$('[data-setup-command]')
  const tenths = Number(step.getAttribute('data-tenths'))
  const hasCommand = command.querySelector(`[data-variant="${index}"]`) !== null
  const ms = setupStepMs[index] ?? 500

  setStep(step, 'running')

  if (hasCommand) {
    command.setAttribute('data-running', '')
    command.style.setProperty('--running', String(index))
    showVariant(command, String(index))

    for (const below of steps.slice(index + 1)) {
      below.setAttribute('data-pushed', '')
    }
  }

  for (let elapsed = 0, frame = 0; elapsed < ms; elapsed += setupFrameMs, frame++) {
    const progress = Math.floor((tenths * elapsed) / ms)

    find(step, '[data-glyph]').textContent = frames[frame % frames.length] ?? ''
    find(step, '[data-time]').textContent = ` ${setupDurationOf(progress)}`
    setBar(bar, index, steps.length, before + progress)
    await t.wait(setupFrameMs)
  }

  setStep(step, 'done')
  find(step, '[data-time]').textContent = ` ${setupDurationOf(tenths)}`
  setBar(bar, index + 1, steps.length, before + tenths)
  command.removeAttribute('data-running')
  command.removeAttribute('style')
  showVariant(command, '')

  for (const below of steps) {
    below.removeAttribute('data-pushed')
  }
}

/**
 * Init: the command, typed, then the CLI's first line. Each question shows with its default, then collapses to its
 * answered line. The setup steps print pending and run in turn under their bar, then the rest prints line by line.
 */
async function playInit(t: SceneTimeline) {
  const [command, header, blank, ...rest] = t.$$(linesSelector('init'))
  const question = t.$('[data-question]')
  const answers = t.$$('[data-answer]')
  const bar = t.$('[data-setup-bar]')
  const steps = t.$$('[data-setup-step]')

  if (command === undefined || header === undefined || blank === undefined) {
    throw new Error("The first-run scene's init has no command or first line")
  }

  await t.wait(300)
  await t.type(command, commandsFor('init'))
  await t.wait(500)
  await printEach(t, [header, blank], 0)
  await t.wait(400)

  for (const [index, answer] of answers.entries()) {
    question.setAttribute('data-asking', '')
    question.style.setProperty('--asking', String(index))
    showVariant(question, String(index))
    await t.wait(800)
    question.removeAttribute('data-asking')
    question.removeAttribute('style')
    showVariant(question, '')
    print(t.stage, answer)
    await t.wait(150)
  }

  const afterAnswers = rest.slice(answers.length)

  await printEach(t, afterAnswers.slice(0, 1), 0)
  setBar(bar, 0, steps.length, 0)
  await printEach(t, [bar, ...steps], 0)

  let tenths = 0

  for (const [index, step] of steps.entries()) {
    await runSetupStep(t, steps, index, tenths)
    tenths += Number(step.getAttribute('data-tenths'))
  }

  await t.wait(300)
  await printEach(t, afterAnswers.slice(steps.length + 2), 90)
}

/**
 * A script: its command, typed, then the CLI's first line, the live reporter's spinner up to the run's snapshot count,
 * then the counts in its place and the lines after it, quickly when there are many, as the update script's baselines.
 */
async function playScript(t: SceneTimeline, chapter: Exclude<FirstRunChapter, 'init'>) {
  const [command, header, counts, ...rest] = t.$$(linesSelector(chapter))

  if (command === undefined || header === undefined || counts === undefined) {
    throw new Error(`The first-run scene's ${chapter} script has no command, first line or counts`)
  }

  print(t.stage, command)
  await t.wait(400)
  await t.type(command, commandsFor(chapter))
  await t.wait(380)
  print(t.stage, header)
  showVariant(counts, 'spinner')
  print(t.stage, counts)
  await spin(t, find(counts, '[data-spinner]'))
  showVariant(counts, 'done')
  await t.wait(200)
  await printEach(t, rest, rest.length > 10 ? 12 : 110)
}

/**
 * The first-run terminal's scene (`FirstRunTerminal`), a chapter per command (`firstRunChapters`): init sets
 * visual-check up; then, with Storybook running in a second tab, the update script writes the first baselines and the
 * check script checks every story against them. Each command is typed in every package manager's form at once. The
 * update script's baselines that the markup leaves out are added at the start and taken out at the end, when they
 * are above the screen, so nothing moves.
 * @public
 */
const firstRunScene = defineScene({
  reset(stage) {
    for (const form of stage.querySelectorAll('[data-command] [data-pm-variant]')) {
      form.replaceChildren()
    }

    addEarlierBaselines(stage)

    // The first command's prompt shows from the start, waiting for it.
    for (const line of [...stage.querySelectorAll('[data-line]')].slice(1)) {
      line.setAttribute(pending, '')
    }

    for (const step of stage.querySelectorAll('[data-setup-step]')) {
      setStep(step, 'pending')
      find(step, '[data-time]').textContent = ''
    }

    find(stage, '[data-cue]').setAttribute(pending, '')
    scrollTo(stage, 1)
  },
  async run(t) {
    for (const [index, chapter] of firstRunChapters.entries()) {
      t.chapter(index)

      if (chapter === 'init') {
        await playInit(t)
      } else {
        if (chapter === 'update') {
          t.$('[data-cue]').removeAttribute(pending)
        }

        await playScript(t, chapter)
      }
    }

    for (const line of t.$$(`[${added}]`)) {
      line.remove()
    }
  },
  // A chapter shown without motion starts at its first line, as far as the screen holds it.
  settle(stage, chapter) {
    const own = [...stage.querySelectorAll(linesSelector(firstRunChapters[chapter] ?? 'init'))]
    const first = own[0]
    const last = own.at(-1)

    if (first === undefined || last === undefined) {
      return
    }

    scrollTo(stage, Math.min(placeOf(stage, last) + 1, placeOf(stage, first) + rowsOf(stage)))
  },
})

export default firstRunScene
