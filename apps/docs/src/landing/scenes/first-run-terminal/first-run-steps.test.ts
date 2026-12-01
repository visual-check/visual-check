import { describe, expect, it } from 'vitest'
import { setupDurationOf } from './first-run-steps'

describe('setupDurationOf', () => {
  it("words a setup step's time as init does: tenths under 10 seconds, whole seconds from there", () => {
    expect(setupDurationOf(0)).toBe('0.0s')
    expect(setupDurationOf(54)).toBe('5.4s')
    expect(setupDurationOf(99)).toBe('9.9s')
    expect(setupDurationOf(126)).toBe('12s')
  })
})
