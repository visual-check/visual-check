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
  title: 'Site chrome/Site header',
  component: SiteHeader,
  decorators: [withThemeContext],
  args: {
    revealAfter,
    sections: [
      { id: 'problem', label: 'Problem' },
      { id: 'how-it-works', label: 'How it works' },
      { id: 'compare', label: 'Compare' },
      { id: 'agent', label: 'Coding agent' },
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
 * Resolves once the header bar in `canvas` has slid down and stopped: its observer reports on a later frame, and it
 * slides in. Throws if the bar hasn't come down within `framesToShow` frames.
 */
async function barShown(canvas: HTMLElement): Promise<void> {
  const bar = canvas.querySelector<HTMLElement>('[data-header-bar]')

  if (bar === null) {
    throw new Error('The header has no bar')
  }

  for (let frame = 0; bar.hasAttribute('inert'); frame++) {
    if (frame === framesToShow) {
      throw new Error(`The header bar didn't slide down within ${framesToShow} frames`)
    }

    await new Promise((resolve) => requestAnimationFrame(resolve))
  }

  await Promise.all(bar.getAnimations().map((animation) => animation.finished))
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
