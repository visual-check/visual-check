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

/**
 * One motion: an easing over a duration, sometimes after a delay.
 */
interface Motion {
  /**
   * The easing token.
   */
  easing: DesignToken
  /**
   * The duration token.
   */
  duration: DesignToken
  /**
   * The delay token, for a motion that waits before it starts.
   */
  delay?: DesignToken
}

// Each duration goes with one easing, as DESIGN.md › Motion pairs them: hovers spring, presses snap, colours fade and
// underlines slide. The misprint's four motions move the docs' table of contents' two plates, some after a delay.
const motions: Motion[] = [
  { easing: motionToken('--ease-spring'), duration: motionToken('--duration-spring') },
  { easing: motionToken('--ease-snap'), duration: motionToken('--duration-snap') },
  { easing: motionToken('--ease-out'), duration: motionToken('--duration-fade') },
  { easing: motionToken('--ease-out'), duration: motionToken('--duration-slide') },
  {
    easing: motionToken('--ease-out'),
    duration: motionToken('--duration-misprint-cyan'),
    delay: motionToken('--duration-misprint-cyan-delay'),
  },
  {
    easing: motionToken('--ease-misprint'),
    duration: motionToken('--duration-misprint-magenta'),
    delay: motionToken('--duration-misprint-magenta-delay'),
  },
  { easing: motionToken('--ease-out'), duration: motionToken('--duration-misprint-cyan-jitter') },
  {
    easing: motionToken('--ease-out'),
    duration: motionToken('--duration-misprint-magenta-jitter'),
    delay: motionToken('--duration-misprint-magenta-jitter-delay'),
  },
]

/**
 * What a row shows of its delay: its name, value and note after the duration's, and the marker's `transitionDelay`.
 * Nothing for a motion without one.
 */
function delayParts(delay: DesignToken | undefined) {
  if (delay === undefined) {
    return { name: '', value: '', note: '', transitionDelay: undefined }
  }

  return {
    name: ` after ${delay.name}`,
    value: `, after ${tokenValue(delay)}`,
    note: ` ${delay.note}`,
    transitionDelay: `var(${delay.name})`,
  }
}

/**
 * A row for each easing and its duration, and its delay if it has one, with their values and notes. Hovering a row
 * moves its marker with that motion; at rest the marker sits still.
 */
function MotionSamples() {
  return (
    <div className="grid gap-6">
      {motions.map(({ easing, duration, delay }) => {
        const delayPart = delayParts(delay)

        return (
          <div key={duration.name} className="group grid gap-2">
            <div className="rounded-md bg-surface p-2">
              <span
                className="block size-icon rounded-sm bg-brand-magenta transition-transform motion-safe:group-hover:translate-x-24"
                style={{
                  transitionTimingFunction: `var(${easing.name})`,
                  transitionDuration: `var(${duration.name})`,
                  transitionDelay: delayPart.transitionDelay,
                }}
              />
            </div>
            <code className="type-code">
              {easing.name} with {duration.name}
              {delayPart.name}
            </code>
            <span className="text-muted type-label">
              {tokenValue(easing)}, {tokenValue(duration)}
              {delayPart.value}
            </span>
            <p className="text-muted type-small">
              {easing.note} {duration.note}
              {delayPart.note}
            </p>
          </div>
        )
      })}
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
 * The motions: hovers spring, presses snap, colours fade, underlines slide, and the misprint's plates slide and jitter.
 */
export const Default: Story = {}
