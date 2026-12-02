import type { Meta, StoryObj } from '@storybook/react-vite'
import { Textarea } from './textarea'

/**
 * A text area under its label, in a column as wide as a line of text.
 */
function LabelledTextarea({
  value,
  className,
}: {
  /**
   * What the reader has written, or nothing for an empty box.
   */
  value?: string
  /**
   * The forced state's classes, such as `is-hover`.
   */
  className?: string
}) {
  return (
    <div className="grid max-w-measure gap-2">
      <label htmlFor="looking-for" className="text-muted type-small">
        What were you looking for that this page didn't tell you? You can leave this empty.
      </label>
      <Textarea id="looking-for" maxLength={1000} defaultValue={value} className={className} />
    </div>
  )
}

const meta = {
  title: 'Components/Textarea',
  component: LabelledTextarea,
} satisfies Meta<typeof LabelledTextarea>

export default meta

type Story = StoryObj<typeof meta>

/**
 * An empty text area under its label, `size-textarea-min` tall.
 */
export const Empty: Story = {}

/**
 * The text area with a reader's answer in it.
 */
export const Filled: Story = { args: { value: 'How to mask an image from a CDN.' } }

/**
 * The text area hovered, forced with `is-hover`: its edge turns the primary text colour.
 */
export const Hover: Story = { args: { className: 'is-hover' } }
