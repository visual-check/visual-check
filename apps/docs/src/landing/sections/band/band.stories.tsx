import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonPlatesInRegister } from '@/landing/pictures/button-plates/button-plates'
import { ProductText } from '@/landing/sections/product-text/product-text'
import { Band } from './band'

const meta = {
  title: 'Landing/Sections/Band',
  component: Band,
} satisfies Meta<typeof Band>

export default meta

// Each story renders a band of its own kind, hero or section, so none takes the meta's args.
type Story = StoryObj

/**
 * A paragraph of the landing page's copy, for a band's content.
 */
function Content() {
  return (
    <p className="max-w-measure text-pretty type-body-lg">
      <ProductText text="visual-check compares every one of your stories with its baseline, a snapshot you approved earlier, and shows you each change as a picture." />
    </p>
  )
}

/**
 * The landing page's intro to how it works, for a band's intro.
 */
function Intro() {
  return (
    <p className="max-w-measure text-pretty type-body-lg">
      <ProductText text="You set visual-check up once, with init. After that, one command saves how your stories look as baselines, and another compares your changes with them." />
    </p>
  )
}

/**
 * A section on the `page` ground: its heading, then its content.
 */
export const Section: Story = {
  render: () => (
    <Band id="problem" tone="page" title="Code review can’t show what changed on screen">
      <Content />
    </Band>
  ),
}

/**
 * A section on the `surface` ground, with an intro under the heading and crop marks at the content's corners.
 */
export const SurfaceWithMarks: Story = {
  render: () => (
    <Band marks id="how-it-works" tone="surface" title="How it works" intro={<Intro />}>
      <Content />
    </Band>
  ),
}

/**
 * A section with a figure beside its heading from the `lg` breakpoint, and under it below that.
 */
export const Beside: Story = {
  render: () => (
    <Band
      id="features"
      tone="page"
      title="The same snapshots on every computer"
      intro={<Intro />}
      beside={<ButtonPlatesInRegister />}
    >
      <Content />
    </Band>
  ),
}

/**
 * The page's first screen: the print marks over the heading, which is the page's `h1`, and the sentence that says
 * what visual-check is.
 */
export const Hero: Story = {
  render: () => (
    <Band
      hero
      marks
      id="hero"
      tone="page"
      title="Proof every story before it ships."
      lead="visual-check is free, open-source visual regression testing for Storybook."
    >
      <Content />
    </Band>
  ),
}

/**
 * The page's last call: the heading in the closing type and the content under it, centred.
 */
export const Closing: Story = {
  render: () => (
    <Band closing id="try-it" tone="page" title="Run it on the Storybook you have open.">
      <p className="max-w-measure text-muted type-small">You need Node 22.17 or later and, by default, Docker.</p>
    </Band>
  ),
}
