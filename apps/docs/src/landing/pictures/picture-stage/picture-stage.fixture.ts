import type { CheckRun } from '@/landing/data/check-run'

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
 * A run like the landing page's, with its own version, for the pictures that show it.
 * @public
 */
export const sampleRun: CheckRun = {
  folder: '~/acme',
  header: 'visual-check 1.2.3 · test · 108 snapshots · 4 workers',
  snapshots: 108,
  workers: 4,
  seconds: 11.4,
  passed: 106,
  failures: [
    {
      storybook: 'web',
      story: 'components-button--default',
      mode: '',
      snapshot: 'web  components-button--default',
      message: '312 differ, 20 allowed',
      pixels: 312,
      diff: '.visual-check/report/images/web/components-button--default.diff.png',
    },
    {
      storybook: 'web',
      story: 'components-modal--default',
      mode: 'mobile',
      snapshot: 'web  components-modal--default  mobile',
      message: '1904 differ, 80 allowed (20 at scale 2)',
      pixels: 1904,
      diff: '.visual-check/report/images/web/components-modal--default.mobile.diff.png',
    },
  ],
  report: '.visual-check/report/report.json',
  shard: { index: 1, count: 2, heading: 'visual-check 1.2.3 · test · shard 1/2', passed: 52 },
}
