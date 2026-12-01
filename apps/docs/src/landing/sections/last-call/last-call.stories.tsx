import type { Meta, StoryObj } from '@storybook/react-vite'
import { LastCall } from './last-call'

const meta = {
  title: 'Landing/Sections/Last call',
  component: LastCall,
} satisfies Meta<typeof LastCall>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The page's end: the init command in the reader's package manager beside a button that copies it, centred.
 */
export const Default: Story = {}
