import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { motionScript } from './motion-script'

/**
 * Runs the head script as a browser would, on a fake `<html>`, with the reader's motion preference.
 */
function runHeadScript(reduceMotion: boolean) {
  const attributes = new Map<string, string>()
  const root = {
    getAttribute: (name: string) => attributes.get(name) ?? null,
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
  }
  const matchMedia = (query: string) => ({ matches: reduceMotion && query === '(prefers-reduced-motion: reduce)' })

  new Function('document', 'matchMedia', 'setTimeout', motionScript)({ documentElement: root }, matchMedia, setTimeout)

  return { attributes, root }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('motionScript', () => {
  it('marks the page to play its scenes, and keeps the mark once the runtime is ready', () => {
    const { attributes, root } = runHeadScript(false)

    expect(attributes.get('data-motion')).toBe('play')
    root.setAttribute('data-scenes', 'ready')
    vi.advanceTimersByTime(3000)

    expect(attributes.get('data-motion')).toBe('play')
  })

  it('removes the mark after 3 seconds without the runtime, so the end states show', () => {
    const { attributes } = runHeadScript(false)

    vi.advanceTimersByTime(2999)
    expect(attributes.get('data-motion')).toBe('play')
    vi.advanceTimersByTime(1)

    expect(attributes.has('data-motion')).toBe(false)
  })

  it('leaves the page alone under reduced motion', () => {
    const { attributes } = runHeadScript(true)

    vi.advanceTimersByTime(3000)

    expect(attributes.size).toBe(0)
  })
})
