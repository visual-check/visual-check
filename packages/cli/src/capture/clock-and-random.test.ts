import { createContext, runInContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { type ClockAndRandom, clockAndRandomScript, isSameClockAndRandom } from './clock-and-random.js'

/**
 * Runs the script for the settings in a fresh `vm` context, standing for a fresh document, and gives a function that
 * evaluates an expression there.
 */
function documentWith(settings: ClockAndRandom): (expression: string) => unknown {
  const context = createContext({})

  runInContext(clockAndRandomScript(settings), context)

  return (expression) => runInContext(expression, context)
}

const start = '2026-01-15T10:00:00Z'
const startMs = Date.parse(start)

describe('clockAndRandomScript', () => {
  it('gives no script when both are off', () => {
    expect(clockAndRandomScript({ clock: false, randomSeed: false })).toBe('')
  })

  it("starts the page's clock at the time given, and keeps it ticking", () => {
    const evaluate = documentWith({ clock: start, randomSeed: false })
    const now = evaluate('Date.now()') as number
    const made = evaluate('new Date().getTime()') as number

    expect(now).toBeGreaterThanOrEqual(startMs)
    expect(now).toBeLessThan(startMs + 1_000)
    expect(made).toBeGreaterThanOrEqual(now)
    expect(made).toBeLessThan(startMs + 1_000)
  })

  it('takes an offset other than Z', () => {
    const evaluate = documentWith({ clock: '2026-01-15T11:00:00+01:00', randomSeed: false })

    expect(Math.abs((evaluate('Date.now()') as number) - startMs)).toBeLessThan(1_000)
  })

  it('gives the pinned time as a string when Date is called without new', () => {
    const evaluate = documentWith({ clock: start, randomSeed: false })

    expect(evaluate('Date()')).toMatch(/^Thu Jan 15 2026 /)
  })

  it('leaves a Date made from a value, parsing, UTC, instanceof and subclasses as they were', () => {
    const evaluate = documentWith({ clock: start, randomSeed: false })

    expect(evaluate('new Date(0).getTime()')).toBe(0)
    expect(evaluate('new Date(2020, 0, 1).getFullYear()')).toBe(2020)
    expect(evaluate("Date.parse('2000-01-01T00:00:00Z')")).toBe(946_684_800_000)
    expect(evaluate('Date.UTC(2000, 0, 1)')).toBe(946_684_800_000)
    expect(evaluate('new Date() instanceof Date')).toBe(true)
    expect(evaluate('new Date().constructor === Date')).toBe(true)
    expect(evaluate('Date.length')).toBe(7)
    expect(evaluate('Date.name')).toBe('Date')
    expect(
      evaluate(`class Day extends Date {}; const day = new Day(); day instanceof Day && day.getTime() >= ${startMs}`),
    ).toBe(true)
  })

  it('leaves Math.random alone when only the clock is pinned', () => {
    const evaluate = documentWith({ clock: start, randomSeed: false })

    expect(evaluate('Math.random.toString()')).toContain('[native code]')
  })

  it('gives every document the same sequence for a seed, and another for another seed', () => {
    const sequence = 'Array.from({ length: 5 }, () => Math.random())'
    const first = documentWith({ clock: false, randomSeed: 42 })(sequence) as number[]
    const second = documentWith({ clock: false, randomSeed: 42 })(sequence) as number[]
    const other = documentWith({ clock: false, randomSeed: 7 })(sequence) as number[]

    expect(first).toEqual(second)
    expect(other).not.toEqual(first)
    expect(new Set(first).size).toBe(5)
    expect(first.every((value) => value >= 0 && value < 1)).toBe(true)
  })

  it('leaves Date alone when only Math.random is seeded', () => {
    const evaluate = documentWith({ clock: false, randomSeed: 1 })

    expect(Math.abs((evaluate('Date.now()') as number) - Date.now())).toBeLessThan(1_000)
  })
})

describe('isSameClockAndRandom', () => {
  it('tells settings that differ in either key apart', () => {
    const settings = { clock: start, randomSeed: 1 }

    expect(isSameClockAndRandom(settings, { ...settings })).toBe(true)
    expect(isSameClockAndRandom(settings, { ...settings, clock: false })).toBe(false)
    expect(isSameClockAndRandom(settings, { ...settings, randomSeed: 2 })).toBe(false)
  })
})
