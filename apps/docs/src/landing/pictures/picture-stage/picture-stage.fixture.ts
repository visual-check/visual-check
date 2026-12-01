import type { CheckRun, RunFailure } from '@/landing/data/check-run'

/**
 * A stage, as `SceneStage` renders it, holding a picture's server markup, in the test's DOM.
 * @public
 */
export function stageWith(markup: string): HTMLElement {
  const stage = document.createElement('figure')

  stage.innerHTML = markup
  document.body.replaceChildren(stage)

  return stage
}

/**
 * What a stage shows, as markup with every element's attributes in name order: equal for two stages in the same state,
 * however their attributes were set.
 * @public
 */
export function stateOf(stage: Element): string {
  const copy = stage.cloneNode(true) as Element

  for (const element of copy.querySelectorAll('*')) {
    const attributes = [...element.attributes]
      .map(({ name, value }) => ({ name, value }))
      .sort((a, b) => a.name.localeCompare(b.name))

    for (const { name } of attributes) {
      element.removeAttribute(name)
    }

    for (const { name, value } of attributes) {
      element.setAttribute(name, value)
    }
  }

  return copy.innerHTML
}

/**
 * A snapshot of the design system's Button story that differs, in a mode or none.
 */
function buttonFailure(mode: string, pixels: number): RunFailure {
  const story = 'components-button--default'

  return {
    storybook: 'design-system',
    story,
    mode,
    snapshot: ['design-system', story, mode].filter((part) => part !== '').join('  '),
    message: `${pixels} differ, 20 allowed`,
    pixels,
    diff: `.visual-check/report/images/design-system/${story}${mode === '' ? '' : `.${mode}`}.diff.png`,
  }
}

const light = buttonFailure('', 1358)
const dark = buttonFailure('dark', 1338)

/**
 * A run like the landing page's, with its own version and two failures, for the pictures that show it.
 * @public
 */
export const sampleRun: CheckRun = {
  folder: '~/visual-check',
  header: 'visual-check 1.2.3 · test · 82 snapshots · 11 workers',
  snapshots: 82,
  workers: 11,
  seconds: 8.9,
  passed: 80,
  failures: [light, dark],
  printed: [dark, light],
  printedAt: [5, 6],
  report: '.visual-check/report/report.json',
  summaries: [
    { heading: 'visual-check 1.2.3 · test', counts: '80 passed · 2 differs', failures: [light, dark] },
    { heading: 'visual-check 1.2.3 · test', counts: '129 passed', failures: [] },
  ],
}
