import { describe, expect, it } from 'vitest'
import { packageManagerStorageKey } from './package-manager'
import { packageManagerScript } from './package-manager-script'

/**
 * Runs the head script as a browser would, on a fake `<html>`, with the given storage.
 */
function runHeadScript(localStorage: { getItem(key: string): string | null }) {
  const attributes = new Map<string, string>()
  const documentElement = { setAttribute: (name: string, value: string) => attributes.set(name, value) }

  new Function('document', 'localStorage', packageManagerScript)({ documentElement }, localStorage)

  return attributes
}

const storing = (value: string | null) => ({
  getItem: (key: string) => (key === packageManagerStorageKey ? value : null),
})

describe('packageManagerScript', () => {
  it('shows the stored package manager', () => {
    expect(runHeadScript(storing('pnpm')).get('data-pm')).toBe('pnpm')
  })

  it('leaves npm showing without a stored choice, or with an unknown one', () => {
    expect(runHeadScript(storing(null)).has('data-pm')).toBe(false)
    expect(runHeadScript(storing('deno')).has('data-pm')).toBe(false)
  })

  it('leaves npm showing when storage is blocked', () => {
    const blocked = {
      getItem: () => {
        throw new Error('SecurityError')
      },
    }

    expect(runHeadScript(blocked).has('data-pm')).toBe(false)
  })
})
