import type { Meta, StoryObj } from '@storybook/react-vite'
import { foundationTokens } from './design-tokens'
import { tokenValue } from './token-value'

// The motion tokens' notes, by name.
const notes = new Map(
  [...foundationTokens.easings(), ...foundationTokens.durations()].map((token) => [token.name, token.note]),
)

// Each easing goes with one duration, as DESIGN.md › Motion pairs them: hovers spring, presses snap, colours fade.
const motions = [
  { easing: '--ease-spring', duration: '--duration-spring' },
  { easing: '--ease-snap', duration: '--duration-snap' },
  { easing: '--ease-out', duration: '--duration-fade' },
]

/**
 * A row for each easing and its duration, with their values and notes. Hovering a row moves its marker with that
 * motion; at rest the marker sits still.
 */
function MotionSamples() {
  return (
    <div className="grid gap-6">
      {motions.map(({ easing, duration }) => (
        <div key={easing} className="group grid gap-2">
          <div className="rounded-md bg-surface p-2">
            <span
              className="block size-icon rounded-sm bg-brand-magenta transition-transform motion-safe:group-hover:translate-x-24"
              style={{ transitionTimingFunction: `var(${easing})`, transitionDuration: `var(${duration})` }}
            />
          </div>
          <code className="type-code">
            {easing} with {duration}
          </code>
          <span className="text-muted type-label">
            {tokenValue(easing)}, {tokenValue(duration)}
          </span>
          <p className="text-muted type-small">
            {notes.get(easing)} {notes.get(duration)}
          </p>
        </div>
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Motion',
  component: MotionSamples,
} satisfies Meta<typeof MotionSamples>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The three motions: hovers spring, presses snap and colours fade.
 */
export const Default: Story = {}
