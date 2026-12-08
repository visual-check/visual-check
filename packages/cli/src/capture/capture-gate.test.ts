import { describe, expect, it } from 'vitest'
import { createCaptureGate } from './capture-gate.js'

/**
 * A capture whose end the test controls, recording when it starts and ends.
 */
interface HeldCapture {
  /**
   * Runs the capture: records its start, then waits for `finish`.
   */
  run: () => Promise<string>
  /**
   * Lets the capture finish.
   */
  finish: () => void
}

/**
 * Makes a capture named `name` that writes `start <name>` and `end <name>` to `log`.
 */
function heldCapture(name: string, log: string[]): HeldCapture {
  let finish: () => void = () => undefined
  const finished = new Promise<void>((resolve) => {
    finish = resolve
  })

  return {
    run: async () => {
      log.push(`start ${name}`)
      await finished
      log.push(`end ${name}`)

      return name
    },
    finish,
  }
}

/**
 * Lets every pending promise callback run.
 */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('createCaptureGate', () => {
  it('runs shared captures side by side', async () => {
    const gate = createCaptureGate()
    const log: string[] = []
    const first = heldCapture('a', log)
    const second = heldCapture('b', log)
    const running = [gate.shared(first.run), gate.shared(second.run)]

    await settle()
    expect(log).toStrictEqual(['start a', 'start b'])
    first.finish()
    second.finish()
    expect(await Promise.all(running)).toStrictEqual(['a', 'b'])
  })

  it('runs a capture alone once the captures in flight finish, holding back the ones asked for meanwhile', async () => {
    const gate = createCaptureGate()
    const log: string[] = []
    const inFlight = heldCapture('in flight', log)
    const alone = heldCapture('alone', log)
    const later = heldCapture('later', log)
    const running = [gate.shared(inFlight.run), gate.alone(alone.run)]

    await settle()
    running.push(gate.shared(later.run))
    await settle()
    expect(log).toStrictEqual(['start in flight'])

    inFlight.finish()
    await settle()
    expect(log).toStrictEqual(['start in flight', 'end in flight', 'start alone'])

    alone.finish()
    await settle()
    expect(log.slice(3)).toStrictEqual(['end alone', 'start later'])

    later.finish()
    await Promise.all(running)
  })

  it('runs captures that ask to run alone one at a time, in the order they asked, before any held-back capture', async () => {
    const gate = createCaptureGate()
    const log: string[] = []
    const first = heldCapture('first', log)
    const second = heldCapture('second', log)
    const held = heldCapture('held', log)
    const running = [gate.alone(first.run), gate.alone(second.run), gate.shared(held.run)]

    await settle()
    expect(log).toStrictEqual(['start first'])

    first.finish()
    await settle()
    expect(log).toStrictEqual(['start first', 'end first', 'start second'])

    second.finish()
    await settle()
    expect(log.slice(3)).toStrictEqual(['end second', 'start held'])

    held.finish()
    await Promise.all(running)
  })

  it('lets the next capture in after one that threw', async () => {
    const gate = createCaptureGate()
    const failing = gate.alone(() => Promise.reject(new Error('Boom')))
    const next = gate.shared(() => Promise.resolve('next'))

    await expect(failing).rejects.toThrow('Boom')
    expect(await next).toBe('next')
  })
})
