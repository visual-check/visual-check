import type { Meta, StoryObj } from '@storybook/react-vite'
import { Compared } from './compared'

const meta = {
  title: 'Landing/Sections/Compared',
  component: Compared,
} satisfies Meta<typeof Compared>

export default meta

type Story = StoryObj<typeof meta>

/**
 * How visual-check compares with the other tools: a tab per tool with the first one selected, the summary table, and
 * the sources closed.
 */
export const Default: Story = {}

/**
 * The same section with the sources open: the pages behind every fact, under each tool's name.
 */
export const SourcesOpen: Story = {
  play: ({ canvasElement }) => {
    const sources = canvasElement.querySelector('details')

    if (sources === null) {
      throw new Error('The section has no sources')
    }

    sources.open = true
  },
}
