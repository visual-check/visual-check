import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentType } from 'react'
import {
  ArrowIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  GitHubIcon,
  type IconProps,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  ThemeIcon,
} from './icons'

const icons: [string, ComponentType<IconProps>][] = [
  ['ArrowIcon', ArrowIcon],
  ['CopyIcon', CopyIcon],
  ['CheckIcon', CheckIcon],
  ['GitHubIcon', GitHubIcon],
  ['ThemeIcon', ThemeIcon],
  ['PlayIcon', PlayIcon],
  ['PauseIcon', PauseIcon],
  ['ReplayIcon', ReplayIcon],
  ['CloseIcon', CloseIcon],
]

/**
 * Every icon in one size, each over its name.
 */
function IconGrid({
  size,
}: {
  /**
   * The icons' size.
   */
  size: NonNullable<IconProps['size']>
}) {
  return (
    <div className="flex flex-wrap gap-6">
      {icons.map(([name, Icon]) => (
        <figure key={name} className="grid justify-items-center gap-2">
          <Icon size={size} />
          <figcaption className="text-muted type-label">{name}</figcaption>
        </figure>
      ))}
    </div>
  )
}

const meta = {
  title: 'Components/Icons',
  component: IconGrid,
} satisfies Meta<typeof IconGrid>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Every icon at `size-icon`, the size for icons in buttons and text.
 */
export const Default: Story = { args: { size: 'default' } }

/**
 * Every icon at `size-icon-lg`, the size for icon buttons.
 */
export const Large: Story = { args: { size: 'lg' } }
