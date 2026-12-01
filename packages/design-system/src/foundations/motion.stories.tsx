import type { Meta, StoryObj } from '@storybook/react-vite'
import { type DesignToken, foundationTokens } from './design-tokens'
import { tokenValue } from './token-value'

// The motion tokens.
const tokens = [...foundationTokens.easings(), ...foundationTokens.durations()]

/**
 * The motion token named `name`, which tokens.css declares.
 */
function motionToken(name: string): DesignToken {
  const token = tokens.find((candidate) => candidate.name === name)

  if (token === undefined) {
    throw new Error(`tokens.css declares no ${name}`)
  }

  return token
}

// Each duration goes with one easing, as DESIGN.md › Motion pairs them: hovers spring, presses snap, colours fade and
// underlines slide.
const motions = [
  { easing: motionToken('--ease-spring'), duration: motionToken('--duration-spring') },
  { easing: motionToken('--ease-snap'), duration: motionToken('--duration-snap') },
  { easing: motionToken('--ease-out'), duration: motionToken('--duration-fade') },
  { easing: motionToken('--ease-out'), duration: motionToken('--duration-slide') },
]

/**
 * A row for each easing and its duration, with their values and notes. Hovering a row moves its marker with that
 * motion; at rest the marker sits still.
 */
function MotionSamples() {
  return (
    <div className="grid gap-6">
      {motions.map(({ easing, duration }) => (
        <div key={duration.name} className="group grid gap-2">
          <div className="rounded-md bg-surface p-2">
            <span
              className="block size-icon rounded-sm bg-brand-magenta transition-transform motion-safe:group-hover:translate-x-24"
              style={{ transitionTimingFunction: `var(${easing.name})`, transitionDuration: `var(${duration.name})` }}
            />
          </div>
          <code className="type-code">
            {easing.name} with {duration.name}
          </code>
          <span className="text-muted type-label">
            {tokenValue(easing)}, {tokenValue(duration)}
          </span>
          <p className="text-muted type-small">
            {easing.note} {duration.note}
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
