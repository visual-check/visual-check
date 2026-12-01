import type { Meta, StoryObj } from '@storybook/react-vite'
import { ColourBar, CropMarks, MarginNote, RegistrationMark } from './print-marks'

const meta = {
  title: 'Components/PrintMarks',
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

/**
 * Crop marks at the corners of a box, a registration mark, the colour bar and a margin note, as a hero sets them. The
 * marks stand outside the box, so it sits inside a page gutter, as a section's content does.
 */
export const Default: Story = {
  render: () => (
    <div className="p-4">
      <div className="relative grid gap-6 p-6">
        <CropMarks />
        <div className="grid grid-cols-3 items-center">
          <RegistrationMark className="col-start-2 justify-self-center" />
          <ColourBar className="justify-self-end" />
        </div>
        <MarginNote figure="259 of 260">
          hidden icons caught by counting anti-aliased pixels, against 118 when they're ignored.
        </MarginNote>
      </div>
    </div>
  ),
}

/**
 * Two margin notes side by side, each a number over the sentence that says what was measured.
 */
export const MarginNotes: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <MarginNote figure="14.0s">
        to check the 129 snapshots of this site’s Storybook in CI, on a GitHub-hosted runner with 4 workers.
      </MarginNote>
      <MarginNote figure="80 ms">
        to a ready story with its own browser driver, instead of 170 ms through a separate run server.
      </MarginNote>
    </div>
  ),
}
