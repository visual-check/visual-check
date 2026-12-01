import type { Meta, StoryObj } from '@storybook/react-vite'
import { textLink } from './text-link'

const meta = {
  title: 'Components/TextLink',
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

/**
 * A link that reads as words, at rest and hovered (forced with `is-hover`), where its underline thickens.
 */
export const Default: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 type-body">
      <a href="#top" className={textLink}>
        See a real CI run
      </a>
      <a href="#top" className={`${textLink} is-hover`}>
        See a real CI run, hovered
      </a>
    </div>
  ),
}

/**
 * The link inside a sentence of body copy.
 */
export const InASentence: Story = {
  render: () => (
    <p className="max-w-measure type-body">
      Every pull request runs the check on a GitHub-hosted runner.{' '}
      <a href="#top" className={textLink}>
        See a real CI run
      </a>{' '}
      to find out what it reports.
    </p>
  ),
}
