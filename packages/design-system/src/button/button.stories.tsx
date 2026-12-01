import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyIcon, GitHubIcon, ThemeIcon } from '../icons/icons'
import { Button, type ButtonProps, IconButton } from './button'

const variants = ['primary', 'accent', 'secondary', 'ghost'] as const
const sizes = ['sm', 'default', 'lg'] as const

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Get started', variant: 'primary', size: 'default', arrow: false, disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    size: { control: 'inline-radio', options: sizes },
  },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

/**
 * One button, with its look in the controls.
 */
export const Default: Story = {}

/**
 * Every look in every size, with an arrow, in one forced state: at rest, hovered or pressed.
 */
function EveryLook({
  state,
}: {
  /**
   * The forced state's classes, or none for the buttons at rest.
   */
  state?: string
}) {
  return (
    <div className="grid gap-4">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-4">
          {sizes.map((size) => (
            <LookButton key={size} variant={variant} size={size} className={state} />
          ))}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <IconButton aria-label="Switch theme" className={state}>
          <ThemeIcon />
        </IconButton>
        <IconButton aria-label="visual-check on GitHub" className={state}>
          <GitHubIcon />
        </IconButton>
      </div>
    </div>
  )
}

/**
 * A button that names its own look, such as "secondary lg".
 */
function LookButton({ variant, size, className }: Pick<ButtonProps, 'variant' | 'size' | 'className'>) {
  return (
    <Button arrow variant={variant} size={size} className={className}>
      {variant} {size}
    </Button>
  )
}

/**
 * Primary, accent, secondary and ghost, each small, default and large, and the icon buttons, at rest.
 */
export const Variants: Story = {
  render: () => <EveryLook />,
}

/**
 * The same buttons hovered, forced with `is-hover`: the plates spring out and the arrow nudges forward.
 */
export const Hover: Story = {
  render: () => <EveryLook state="is-hover" />,
}

/**
 * The same buttons pressed, forced with `is-hover is-active`: the plates spring back.
 */
export const Active: Story = {
  render: () => <EveryLook state="is-hover is-active" />,
}

/**
 * Calls to action at the end of a section: links styled as buttons through `asChild`, and a ghost button.
 */
export const Links: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button asChild arrow size="lg">
        <a href="#top">Set up visual-check</a>
      </Button>
      <Button asChild variant="accent" size="lg">
        <a href="#top">Try it on your Storybook</a>
      </Button>
      <Button asChild variant="secondary" size="lg">
        <a href="#top">View on GitHub</a>
      </Button>
      <Button variant="ghost" size="lg">
        Read the docs
      </Button>
    </div>
  ),
}

/**
 * Small buttons as the docs use them: with an icon, plain, and disabled.
 */
export const Small: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button size="sm">
        <CopyIcon />
        Copy
      </Button>
      <Button variant="secondary" size="sm">
        Next page
      </Button>
      <Button disabled variant="secondary" size="sm">
        Disabled
      </Button>
    </div>
  ),
}
