import type { Meta, StoryObj } from '@storybook/react-vite'
import { withThemeContext } from '@visual-check/design-system/storybook/theme'
import { SiteHeader } from './site-header'

/**
 * The id of the element the header bar waits for in these stories.
 */
const revealAfter = 'story-reveal-after'

// How many frames the bar story waits for the bar before it gives up: about two seconds.
const framesToShow = 120

const meta = {
  title: 'Site chrome/SiteHeader',
  component: SiteHeader,
  decorators: [withThemeContext],
  args: {
    revealAfter,
    sections: [
      { id: 'problem', label: 'Problem' },
      { id: 'how-it-works', label: 'How it works' },
      { id: 'agent', label: 'Coding agent' },
      { id: 'compare', label: 'Compare' },
      { id: 'faq', label: 'FAQ' },
    ],
  },
} satisfies Meta<typeof SiteHeader>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The header at the top of the landing page: the logo alone, with the bar hidden above the page, because the element
 * it waits for isn't on the page.
 */
export const TopRow: Story = {}

/**
 * Resolves on the first frame on which `settled` holds. Throws `failure` if it hasn't within `framesToShow` frames.
 */
async function frameWhen(settled: () => boolean, failure: string): Promise<void> {
  for (let frame = 0; !settled(); frame++) {
    if (frame === framesToShow) {
      throw new Error(`${failure} within ${framesToShow} frames`)
    }

    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
}

/**
 * Resolves once `element` in `canvas` has come to rest, as `settled` says, and stopped moving. Throws if `canvas` has
 * no such element, or if it hasn't come to rest within `framesToShow` frames.
 */
async function atRest(
  canvas: HTMLElement,
  selector: string,
  settled: (element: HTMLElement) => boolean,
  failure: string,
): Promise<void> {
  const element = canvas.querySelector<HTMLElement>(selector)

  if (element === null) {
    throw new Error(`The header has no ${selector}`)
  }

  await frameWhen(() => settled(element), failure)
  await Promise.all(element.getAnimations().map((animation) => animation.finished))
}

/**
 * Resolves once the header bar in `canvas` has slid down and stopped: its observer reports on a later frame, and it
 * slides in.
 */
function barShown(canvas: HTMLElement): Promise<void> {
  return atRest(canvas, '[data-header-bar]', (bar) => !bar.hasAttribute('inert'), "The header bar didn't slide down")
}

/**
 * The header bar slid down, as once the hero's install command has scrolled past. Here the element it waits for sits
 * above the bar from the start, so the bar shows without any scrolling: the logo, the links to the page's sections,
 * GitHub, the theme toggle and Get started.
 */
export const Bar: Story = {
  render: (args) => (
    <>
      <div id={revealAfter} />
      <SiteHeader {...args} />
    </>
  ),
  play: ({ canvasElement }) => barShown(canvasElement),
}

/**
 * Resolves once the nav's underline in `canvas` is at rest under a link: shown, placed, and with nothing moving.
 */
function underlineAtRest(canvas: HTMLElement): Promise<void> {
  return atRest(
    canvas,
    '[data-nav-underline]',
    (line) => !line.hasAttribute('data-hidden') && !line.hasAttribute('data-still'),
    "The underline didn't come to rest",
  )
}

/**
 * The header bar with a section of the page in view under it, How it works: its link is the current one, and the
 * nav's one underline rests under it in cyan.
 */
export const BarOnASection: Story = {
  render: (args) => (
    <>
      <div id={revealAfter} />
      <SiteHeader {...args} />
      <section id="how-it-works" className="h-screen" />
    </>
  ),
  play: async ({ canvasElement }) => {
    await barShown(canvasElement)
    await underlineAtRest(canvasElement)
  },
}
