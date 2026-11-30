import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tabsScript } from './tabs-script'

/**
 * Runs the head script as a browser would, on a fake `<html>`.
 */
function runHeadScript() {
  const attributes = new Map<string, string>()
  const root = {
    getAttribute: (name: string) => attributes.get(name) ?? null,
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
  }

  new Function('document', 'setTimeout', tabsScript)({ documentElement: root }, setTimeout)

  return { attributes, root }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('tabsScript', () => {
  it('marks the page to wait for the tabs, and leaves the mark alone once the island is ready', () => {
    const { attributes, root } = runHeadScript()

    expect(attributes.get('data-tabs')).toBe('wait')
    root.setAttribute('data-tabs', 'ready')
    vi.advanceTimersByTime(3000)

    expect(attributes.get('data-tabs')).toBe('ready')
  })

  it('removes the mark after 3 seconds without the island, so every panel shows', () => {
    const { attributes } = runHeadScript()

    vi.advanceTimersByTime(2999)
    expect(attributes.get('data-tabs')).toBe('wait')
    vi.advanceTimersByTime(1)

    expect(attributes.has('data-tabs')).toBe(false)
  })
})
