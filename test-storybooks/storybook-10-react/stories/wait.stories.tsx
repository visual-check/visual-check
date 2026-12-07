import type { Meta, StoryObj } from '@storybook/react-vite'
import { waitForQuietDom, waitForRequests } from '@visual-check/storybook'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { visualCheck } from '../.storybook/visual-check.ts'

/**
 * What a note shows.
 */
interface NoteProps {
  /**
   * The note's text.
   */
  children: ReactNode
}

/**
 * A plain bordered note, the box each wait story shows its result in.
 */
function Note({ children }: NoteProps) {
  return (
    <div
      style={{
        width: 400,
        padding: 16,
        border: '1px solid #a1a1aa',
        borderRadius: 6,
        background: '#f4f4f5',
        fontFamily: 'sans-serif',
        fontSize: 16,
        lineHeight: 1.5,
      }}
    >
      {children}
    </div>
  )
}

/**
 * A note whose paragraph says no wait hook ran, until a hook sets its text.
 */
function WaitTarget() {
  return (
    <Note>
      <p data-wait-target style={{ margin: 0 }}>
        wait didn't run
      </p>
    </Note>
  )
}

/**
 * How long the late content takes to show, in milliseconds.
 */
const lateContentDelay = 1500

/**
 * How long the `wait` of `AwaitsLateContent` looks for the late content before it gives up, in milliseconds: well past
 * its delay, and within visual-check's default `readyTimeout` of 10 s.
 */
const lateContentTimeout = 5000

/**
 * A note that says `Loading`, then `Late content` once a timer has run for 1500 ms.
 */
function LateContent() {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), lateContentDelay)

    return () => clearTimeout(timer)
  }, [])

  return <Note>{loaded ? 'Late content' : 'Loading'}</Note>
}

/**
 * How many requests `RequestChain` makes, one after the other.
 */
const chainLength = 6

/**
 * How long `RequestChain` waits between one request's end and the next one's start, in milliseconds: well under
 * `waitForRequests`'s default quiet period of 500 ms, so the chain never looks quiet, while the whole chain takes far
 * longer than that period.
 */
const chainGap = 200

/**
 * Requests the Storybook's own `index.json`, by `fetch` for an even step and by XHR for an odd one, so both kinds count.
 * It's on the story's own origin, so it's never a real network request.
 */
function requestIndex(step: number): Promise<void> {
  if (step % 2 === 0) {
    return fetch('index.json').then((response) => response.text().then(() => undefined))
  }

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()

    request.addEventListener('load', () => resolve())
    request.addEventListener('error', () => reject(new Error('visual-check: the XHR for index.json failed')))
    request.open('GET', 'index.json')
    request.send()
  })
}

/**
 * A note that makes 6 requests one after the other, 200 ms apart, and counts them done: `Loading: 2 of 6 requests
 * done`, then `All 6 requests done`.
 */
function RequestChain() {
  const [done, setDone] = useState(0)

  useEffect(() => {
    const request = (step: number): void => {
      void requestIndex(step).then(() => {
        setDone(step + 1)

        if (step + 1 < chainLength) {
          setTimeout(() => request(step + 1), chainGap)
        }
      })
    }

    request(0)
  }, [])

  return (
    <Note>
      {done === chainLength ? `All ${chainLength} requests done` : `Loading: ${done} of ${chainLength} requests done`}
    </Note>
  )
}

/**
 * How long `GrowingBar` grows its bar for, in milliseconds: far longer than `waitForQuietDom`'s default quiet period of
 * 300 ms, while each frame changes the bar's width well within it, so the page never looks quiet until the bar stops.
 */
const barGrowth = 1500

/**
 * The bar's full width in pixels, which it ends at whatever the frames' timing.
 */
const barWidth = 300

/**
 * A note with a bar that a `requestAnimationFrame` loop grows from 0 to 300 px wide over 1500 ms, setting its inline
 * width on every frame, as a chart library animates its bars. On the frame that reaches 1500 ms, it sets the full
 * width exactly, stops and shows `Grown`.
 */
function GrowingBar() {
  const bar = useRef<HTMLDivElement>(null)
  const [grown, setGrown] = useState(false)

  useEffect(() => {
    let start: number | undefined
    let frame = requestAnimationFrame(function grow(now) {
      start ??= now

      const elapsed = now - start

      if (elapsed >= barGrowth) {
        bar.current?.style.setProperty('width', `${barWidth}px`)
        setGrown(true)

        return
      }

      bar.current?.style.setProperty('width', `${(barWidth * elapsed) / barGrowth}px`)
      frame = requestAnimationFrame(grow)
    })

    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <Note>
      <div style={{ height: 24, background: '#d4d4d8' }}>
        <div ref={bar} style={{ width: 0, height: '100%', background: '#2563eb' }} />
      </div>
      <p style={{ margin: '8px 0 0' }}>{grown ? 'Grown' : 'Growing'}</p>
    </Note>
  )
}

/**
 * Sets the text of the story's `[data-wait-target]` element, when it has one.
 */
function writeWaitTarget(canvasElement: HTMLElement, text: string): void {
  const target = canvasElement.querySelector('[data-wait-target]')

  if (target !== null) {
    target.textContent = text
  }
}

const meta = {
  title: 'Wait',
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

/**
 * Sets no `wait` of its own, so it inherits the preview's, which writes `preview wait ran` into the note.
 */
export const InheritsPreviewWait: Story = {
  render: () => <WaitTarget />,
}

/**
 * Its own `wait` replaces the preview's and writes `story wait ran` into the note.
 */
export const OwnWait: Story = {
  parameters: {
    ...visualCheck({
      wait: ({ canvasElement }) => {
        writeWaitTarget(canvasElement, 'story wait ran')
      },
    }),
  },
  render: () => <WaitTarget />,
}

/**
 * `wait: null` turns the preview's hook off, so the note still says `wait didn't run`.
 */
export const WaitTurnedOff: Story = {
  parameters: { ...visualCheck({ wait: null }) },
  render: () => <WaitTarget />,
}

/**
 * The note shows `Late content` 1500 ms after it renders, long after Storybook reports the story finished. Its `wait`
 * finds that text through `canvas`, which visual-check builds from `storybook/test` as `play` gets it, so the snapshot
 * shows `Late content`.
 */
export const AwaitsLateContent: Story = {
  parameters: {
    ...visualCheck({
      wait: async ({ canvas }) => {
        await canvas.findByText('Late content', undefined, { timeout: lateContentTimeout })
      },
    }),
  },
  render: () => <LateContent />,
}

/**
 * The note makes 6 requests, `fetch` and XHR in turn, 200 ms apart, long after Storybook reports the story finished.
 * Its `wait` is `waitForRequests` with its defaults, which counts them from the preview's `watchRequests` on and waits
 * until none has been open for 500 ms, so the snapshot shows `All 6 requests done`.
 */
export const AwaitsRequests: Story = {
  parameters: { ...visualCheck({ wait: () => waitForRequests() }) },
  render: () => <RequestChain />,
}

/**
 * The note's bar grows from a `requestAnimationFrame` loop over 1500 ms, long after Storybook reports the story
 * finished. Its `wait` is `waitForQuietDom` with its defaults, which waits until the page's DOM hasn't changed for
 * 300 ms, so the snapshot shows the bar at its full width and `Grown`.
 */
export const AwaitsQuietDom: Story = {
  parameters: { ...visualCheck({ wait: () => waitForQuietDom() }) },
  render: () => <GrowingBar />,
}

/**
 * Its `wait` throws, so the story is broken, `wait-threw`, and its line says what it threw. Its committed baseline is
 * the story with a `wait` that does nothing.
 */
export const Throws: Story = {
  parameters: {
    ...visualCheck({
      wait: () => {
        throw new Error('visual-check: wait threw')
      },
    }),
  },
  render: () => <Note>the wait hook throws</Note>,
}
