import type { Meta, StoryObj } from '@storybook/react-vite'
import { PageFeedback } from './page-feedback'

const meta = {
  title: 'Docs/PageFeedback',
  component: PageFeedback,
  // The widget shows through `<html data-analytics>` only when PostHog runs, which it never does here: the attribute on
  // a wrapper shows it the same way. The wrapper is as wide as a docs page's article.
  decorators: [
    (Story) => (
      <div data-analytics="" className="max-w-measure px-4 pb-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageFeedback>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Presses the widget's button named `name` until the island, once it runs, marks it pressed. It counts frames and sets
 * no timer.
 */
async function press(canvas: HTMLElement, name: 'yes' | 'no') {
  const button = canvas.querySelector<HTMLButtonElement>(`button[data-helpful="${name}"]`)

  if (button === null) {
    throw new Error(`The widget has no ${name} button`)
  }

  for (let frame = 0; frame < 600 && button.getAttribute('aria-pressed') !== 'true'; frame++) {
    button.click()
    await new Promise(requestAnimationFrame)
  }
}

/**
 * The question at the end of a docs page, with Yes and No.
 */
export const Question: Story = {}

/**
 * After Yes: the button stays pressed and the status thanks the reader.
 */
export const AfterYes: Story = {
  play: ({ canvasElement }) => press(canvasElement, 'yes'),
}

/**
 * After No: the form asks what the reader was looking for, with the focus in its text area.
 */
export const AfterNo: Story = {
  play: ({ canvasElement }) => press(canvasElement, 'no'),
}

/**
 * After Send: the form is gone and the status says what happens to the answer.
 */
export const AfterSend: Story = {
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'no')

    const form = canvasElement.querySelector('form')
    const text = form?.querySelector('textarea')

    if (!form || !text) {
      throw new Error('The widget has no form')
    }

    text.value = 'How to run the check in CI'
    form.requestSubmit()
  },
}
