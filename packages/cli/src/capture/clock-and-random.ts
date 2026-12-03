/**
 * The page's clock and `Math.random` during a capture: the time `Date` starts at, as an ISO string with its offset,
 * and the seed of `Math.random`. `false` leaves that one as the browser has it.
 *
 * @public
 */
export interface ClockAndRandom {
  /**
   * The time the page's `Date` starts at, such as `'2026-01-15T10:00:00Z'`, or `false` for the real clock.
   */
  clock: string | false
  /**
   * The seed of the page's `Math.random`, a whole number from 0 to 4294967295, or `false` for the browser's own.
   */
  randomSeed: number | false
}

/**
 * Says whether two settings pin the clock and seed `Math.random` the same way.
 *
 * @public
 */
export function isSameClockAndRandom(one: ClockAndRandom, other: ClockAndRandom): boolean {
  return one.clock === other.clock && one.randomSeed === other.randomSeed
}

/**
 * Gives the script that pins the clock and seeds `Math.random` at the start of every document of a page, before the
 * page's own scripts, or `''` when both are `false`.
 *
 * The clock ticks from the time it starts at instead of freezing, so code that measures elapsed time still works: each
 * document's `Date` starts at that time when the script runs, and moves on with the real clock from there. Only a
 * `Date` made without arguments, `Date()` and `Date.now()` read it. `Date` made from a value, `Date.parse`, `Date.UTC`,
 * `instanceof Date` and subclasses of `Date` work as before, and `performance.now()` is left alone.
 *
 * `Math.random` becomes mulberry32 seeded with the seed, so every document runs through the same sequence, and so does
 * a library such as faker that seeds itself from `Math.random`. `crypto.getRandomValues` and `crypto.randomUUID` are
 * left alone.
 *
 * @public
 */
export function clockAndRandomScript({ clock, randomSeed }: ClockAndRandom): string {
  const parts = [
    ...(clock === false ? [] : [pinClockSource(Date.parse(clock))]),
    ...(randomSeed === false ? [] : [seedRandomSource(randomSeed)]),
  ]

  return parts.join('\n')
}

/**
 * The source that replaces `Date` with one that starts at `startMs` and ticks.
 */
function pinClockSource(startMs: number): string {
  return `(() => {
  const RealDate = globalThis.Date
  const realNow = RealDate.now
  const offset = ${startMs} - realNow()
  const pinnedNow = () => realNow() + offset
  function Date(...args) {
    if (new.target === undefined) {
      return new RealDate(pinnedNow()).toString()
    }

    return Reflect.construct(RealDate, args.length === 0 ? [pinnedNow()] : args, new.target)
  }
  Object.setPrototypeOf(Date, RealDate)
  Object.defineProperty(Date, 'length', { value: RealDate.length })
  Object.defineProperty(Date, 'prototype', { value: RealDate.prototype, writable: false })
  Object.defineProperty(Date, 'now', { value: function now() { return pinnedNow() }, writable: true, configurable: true })
  Object.defineProperty(RealDate.prototype, 'constructor', { value: Date, writable: true, configurable: true })
  Object.defineProperty(globalThis, 'Date', { value: Date, writable: true, configurable: true })
})();`
}

/**
 * The source that replaces `Math.random` with mulberry32 seeded with `seed`.
 */
function seedRandomSource(seed: number): string {
  return `(() => {
  let state = ${seed} >>> 0
  Object.defineProperty(Math, 'random', {
    value: function random() {
      state = (state + 0x6d2b79f5) >>> 0
      let t = state
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    },
    writable: true,
    configurable: true,
  })
})();`
}
