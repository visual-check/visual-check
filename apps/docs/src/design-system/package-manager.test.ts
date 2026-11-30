import { describe, expect, it, vi } from 'vitest'
import {
  choosePackageManager,
  commandFor,
  commandsFor,
  packageManagerFrom,
  packageManagerStorageKey,
  textFor,
} from './package-manager'

describe('commandFor', () => {
  it.each([
    ['npm', 'init', 'npx @visual-check/cli init'],
    ['pnpm', 'init', 'pnpm dlx @visual-check/cli init'],
    ['yarn', 'init', 'yarn dlx @visual-check/cli init'],
    ['bun', 'init', 'bunx @visual-check/cli init'],
    ['npm', 'check', 'npm run visual:check'],
    ['pnpm', 'check', 'pnpm visual:check'],
    ['yarn', 'check', 'yarn visual:check'],
    ['bun', 'check', 'bun run visual:check'],
    ['npm', 'update', 'npm run visual:update'],
    ['pnpm', 'update', 'pnpm visual:update'],
    ['yarn', 'update', 'yarn visual:update'],
    ['bun', 'update', 'bun run visual:update'],
  ] as const)('gives %s’s %s command', (packageManager, action, command) => {
    expect(commandFor(packageManager, action)).toBe(command)
  })
})

describe('commandsFor', () => {
  it('gives the command in every package manager’s form', () => {
    expect(commandsFor('check')).toEqual({
      npm: 'npm run visual:check',
      pnpm: 'pnpm visual:check',
      yarn: 'yarn visual:check',
      bun: 'bun run visual:check',
    })
  })
})

describe('packageManagerFrom', () => {
  it('reads a known package manager', () => {
    expect(packageManagerFrom('pnpm')).toBe('pnpm')
    expect(packageManagerFrom('bun')).toBe('bun')
  })

  it('falls back to npm when the value is missing or unknown', () => {
    expect(packageManagerFrom(null)).toBe('npm')
    expect(packageManagerFrom('deno')).toBe('npm')
    expect(packageManagerFrom('')).toBe('npm')
  })
})

describe('textFor', () => {
  it('gives the form the page shows, or a plain text as it is', () => {
    expect(textFor(commandsFor('update'), 'yarn')).toBe('yarn visual:update')
    expect(textFor(commandsFor('update'), null)).toBe('npm run visual:update')
    expect(textFor('npx @visual-check/cli init', 'pnpm')).toBe('npx @visual-check/cli init')
  })
})

describe('choosePackageManager', () => {
  it('shows the package manager on the page and keeps the choice', () => {
    const root = { setAttribute: vi.fn() }
    const storage = { setItem: vi.fn() }

    choosePackageManager('bun', root, () => storage)

    expect(root.setAttribute).toHaveBeenCalledWith('data-pm', 'bun')
    expect(storage.setItem).toHaveBeenCalledWith(packageManagerStorageKey, 'bun')
  })

  it('still shows the choice when storage is blocked', () => {
    const root = { setAttribute: vi.fn() }

    choosePackageManager('pnpm', root, () => {
      throw new Error('SecurityError')
    })

    expect(root.setAttribute).toHaveBeenCalledWith('data-pm', 'pnpm')
  })
})
