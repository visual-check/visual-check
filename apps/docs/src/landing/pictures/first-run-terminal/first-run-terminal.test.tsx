// @vitest-environment happy-dom

import { commandFor } from '@visual-check/design-system/package-manager'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FirstRun } from '@/landing/data/first-run'
import { firstRunStories } from '@/landing/data/first-run-stories'
import { stageWith, stateOf } from '@/landing/pictures/picture-stage/picture-stage.fixture'
import firstRunScene from '@/landing/scenes/first-run-terminal/first-run-scene'
import { createSceneController, type SceneSnapshot } from '@/landing/scenes/runtime/scene'
import { FirstRunTerminal } from './first-run-terminal'

/**
 * A session like the landing page's, with its own versions.
 */
const sampleRun: FirstRun = {
  version: '1.2.3',
  browserVersion: '157.0.0',
  folder: '~/acme',
  storybook: { folder: 'acme', name: 'web', url: 'http://127.0.0.1:6006' },
  snapshots: 108,
  workers: 4,
  seconds: 11.4,
  headers: {
    update: 'visual-check 1.2.3 · update · 108 snapshots · 4 workers',
    check: 'visual-check 1.2.3 · test · 108 snapshots · 4 workers',
  },
  baselines: firstRunStories,
  report: '.visual-check/report/report.json',
  ciDocs: 'https://visual-check.vercel.app/docs/ci',
}

const rows = 10

const markup = renderToStaticMarkup(<FirstRunTerminal rows={rows} {...sampleRun} />)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/**
 * The text of each line, in order, the ones not printed yet left out: a line of stacked wordings by its current one.
 */
const printed = (stage: HTMLElement) =>
  [...stage.querySelectorAll('[data-line]:not([data-pending])')].map((line) =>
    line.querySelector('[data-variant]') === null
      ? (line.textContent ?? '')
      : (line.querySelector('[data-current]')?.textContent ?? ''),
  )

/**
 * The lines the screen shows: the printed lines the session's transform brings to its `rows` lines.
 */
const onScreen = (stage: HTMLElement) => {
  const lines = [...stage.querySelectorAll('[data-line]')]
  const below = Number(/translateY\((\d+)lh\)/.exec(transformOf(stage))?.[1] ?? 0)
  const last = lines.length - below

  return lines
    .slice(last - rows, last)
    .map((line) => (line.hasAttribute('data-pending') ? '' : (line.textContent ?? '')))
}

/**
 * The session's transform: how many lines it is moved down from the screen's bottom, or none.
 */
const transformOf = (stage: HTMLElement) => stage.querySelector<HTMLElement>('[data-session]')?.style.transform ?? ''

describe('the first-run scene on the terminal the server renders', () => {
  it('renders the end state: every command in every package manager, and the session as the screen shows it last', () => {
    const stage = stageWith(markup)

    expect(stage.querySelector('[data-chapter="init"] [data-pm-variant="pnpm"]')?.textContent).toBe(
      commandFor('pnpm', 'init'),
    )
    expect(stage.querySelector('[data-chapter="check"] [data-pm-variant="bun"]')?.textContent).toBe(
      commandFor('bun', 'check'),
    )
    expect(onScreen(stage)).toEqual([
      'written .visual-check/baselines/wip-togglebutton--disabled.png',
      'written .visual-check/baselines/wip-togglebutton--radio-checked.png',
      'written .visual-check/baselines/wip-togglebutton--radio-unchecked.png',
      'written .visual-check/baselines/wip-togglebutton--inside-toggle-group.png',
      'written .visual-check/baselines/design-system-typography--typography-system.png',
      'Report: .visual-check/report/report.json',
      expect.stringContaining('npm run visual:check'),
      'visual-check 1.2.3 · test · 108 snapshots · 4 workers',
      '108 passed · 11.4s',
      'Report: .visual-check/report/report.json',
    ])
    expect(stage.querySelector('[data-pending], [data-asking], [data-running], [data-pushed]')).toBeNull()
    expect(transformOf(stage)).toBe('')
  })

  it('holds in its markup only the baselines the screen shows at the end, under a count of all of them', () => {
    const stage = stageWith(markup)

    expect(stage.querySelectorAll('[data-chapter="update"] [data-line]')).toHaveLength(3 + (rows - 5) + 1)
    expect(printed(stage)).toContain('108 written')
  })

  it('words init as the CLI does: answered questions, setup steps done, then the next steps', () => {
    const stage = stageWith(markup)

    expect(printed(stage)).toEqual(
      expect.arrayContaining([
        '✓✓ visual-check init · v1.2.3',
        '✓ Name of the Storybook in acme web',
        '✓ Install the agent skill? yes',
        '━━━━━━━━━━━━━━━━━━━━ 5/5 · 12s',
        "✓ Install visual-check's packages 5.4s",
        '· storybook add edited .storybook/main.ts; check its formatting.',
        'To run visual-check in CI, see https://visual-check.vercel.app/docs/ci.',
      ]),
    )
    expect(
      [...stage.querySelectorAll('[data-chapter="init"] [data-pm-variant="pnpm"]')]
        .filter((form) => form.closest('[data-command], [data-setup-command]') === null)
        .map((form) => form.textContent),
    ).toEqual(['pnpm run storybook       ', 'pnpm run visual:update   ', 'pnpm run visual:check    '])
  })

  it('resets to the start state: an empty prompt, every baseline waiting to print, and Storybook not running yet', () => {
    const stage = stageWith(markup)

    firstRunScene.reset(stage)

    const lines = stage.querySelectorAll('[data-line]').length

    expect(printed(stage)).toEqual(['$ '])
    expect(stage.querySelectorAll('[data-chapter="update"] [data-line]')).toHaveLength(3 + firstRunStories.length + 1)
    expect(stage.querySelector('[data-cue]')?.hasAttribute('data-pending')).toBe(true)
    expect(transformOf(stage)).toBe(`translateY(${lines - rows}lh)`)
  })

  it('asks each question in place of its answer, then runs each setup step with its command under it', async () => {
    const stage = stageWith(markup)
    const controller = createSceneController(stage, firstRunScene, () => {})
    const question = () => stage.querySelector<HTMLElement>('[data-question]')

    controller.play()
    // The command, typed, and the CLI's first line.
    await vi.advanceTimersByTimeAsync(2300)

    expect(question()?.hasAttribute('data-asking')).toBe(true)
    expect(question()?.style.getPropertyValue('--asking')).toBe('0')
    expect(question()?.querySelector('[data-current]')?.textContent).toContain('Name of the Storybook in acme')

    await vi.advanceTimersByTimeAsync(900)

    expect(question()?.style.getPropertyValue('--asking')).toBe('1')
    expect(stage.querySelectorAll('[data-answer]:not([data-pending])')).toHaveLength(1)

    // The last answer, the first step, and into the second, which installs the packages.
    await vi.advanceTimersByTimeAsync(5200)

    const steps = [...stage.querySelectorAll('[data-setup-step]')]
    const command = stage.querySelector<HTMLElement>('[data-setup-command]')

    expect(steps.map((step) => step.getAttribute('data-state'))).toEqual([
      'done',
      'running',
      'pending',
      'pending',
      'pending',
    ])
    expect(steps[1]?.querySelector('[data-time]')?.textContent).toMatch(/^ \d\.\ds$/)
    expect(command?.hasAttribute('data-running')).toBe(true)
    expect(command?.querySelector('[data-current] [data-pm-variant="npm"]')?.textContent).toBe(
      'npm install --save-dev --save-exact @visual-check/cli@1.2.3 @visual-check/storybook@1.2.3 @visual-check/storybook-addon@1.2.3',
    )
    expect(steps.map((step) => step.hasAttribute('data-pushed'))).toEqual([false, false, true, true, true])
    expect(stage.querySelector('[data-setup-bar] [data-count]')?.textContent).toBe('1/5')
  })

  it('says Storybook runs in a second tab, then counts the update in milliseconds under a second', async () => {
    const stage = stageWith(markup)
    const controller = createSceneController(stage, firstRunScene, () => {})
    const spinner = () => stage.querySelector('[data-chapter="update"] [data-spinner]')

    controller.jump(1)
    // The command, typed, and its first line: the spinner turns.
    await vi.advanceTimersByTimeAsync(1460)

    expect(stage.querySelector('[data-cue]')?.hasAttribute('data-pending')).toBe(false)
    expect(spinner()?.textContent).toMatch(/^\S \d+\/108 snapshots · 4 workers · \d+ ms$/)
    expect(transformOf(stage)).toMatch(/^translateY\(\d+lh\)$/)
  })

  it("plays from the start state to exactly the server's end state, in three chapters", async () => {
    const stage = stageWith(markup)
    const end = stateOf(stage)
    const chapters: number[] = []
    const controller = createSceneController(stage, firstRunScene, (snapshot: SceneSnapshot) => {
      if (chapters.at(-1) !== snapshot.chapter) {
        chapters.push(snapshot.chapter)
      }
    })

    controller.play()
    await vi.runAllTimersAsync()

    expect(stateOf(stage)).toBe(end)
    expect(chapters).toEqual([-1, 0, 1, 2])
  })

  it('shows each chapter without motion from its command, as far as the screen holds it, and the last at the end', async () => {
    const stage = stageWith(markup)
    const end = stateOf(stage)
    const controller = createSceneController(stage, firstRunScene, () => {})

    controller.show(0)
    await vi.runAllTimersAsync()

    expect(onScreen(stage).slice(0, 2)).toEqual([
      expect.stringContaining('npx @visual-check/cli init'),
      '✓✓ visual-check init · v1.2.3',
    ])

    controller.show(1)
    await vi.runAllTimersAsync()

    expect(onScreen(stage).slice(0, 4)).toEqual([
      expect.stringContaining('npm run visual:update'),
      'visual-check 1.2.3 · update · 108 snapshots · 4 workers',
      '108 written',
      'written .visual-check/baselines/components-alert--success.png',
    ])

    controller.show(2)
    await vi.runAllTimersAsync()

    expect(stateOf(stage)).toBe(end)
  })
})
