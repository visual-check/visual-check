import { describe, expect, it, vi } from 'vitest'
import { commandsFor } from '../package-manager/package-manager'
import { copiedFor, copyText } from './copy-text'

/**
 * A fake `<html>` with the given `data-pm`.
 */
const page = (packageManager: string | null) => ({
  getAttribute: (name: string) => (name === 'data-pm' ? packageManager : null),
})

describe('copyText', () => {
  it('copies the form of the command the page shows', async () => {
    const clipboard = { writeText: vi.fn(async () => {}) }

    expect(await copyText(commandsFor('init'), page('pnpm'), clipboard)).toBe('copied')
    expect(await copyText(commandsFor('check'), page('bun'), clipboard)).toBe('copied')
    expect(await copyText(commandsFor('check'), page(null), clipboard)).toBe('copied')

    expect(clipboard.writeText.mock.calls).toEqual([
      ['pnpm dlx @visual-check/cli init'],
      ['bun run visual:check'],
      ['npm run visual:check'],
    ])
  })

  it('copies a plain text as it is', async () => {
    const clipboard = { writeText: vi.fn(async () => {}) }

    await copyText('export const Primary = {}', page('yarn'), clipboard)

    expect(clipboard.writeText).toHaveBeenCalledWith('export const Primary = {}')
  })

  it('says when the clipboard refused', async () => {
    const clipboard = { writeText: vi.fn(async () => Promise.reject(new Error('NotAllowedError'))) }

    expect(await copyText('npx @visual-check/cli init', page(null), clipboard)).toBe('failed')
  })
})

describe('copiedFor', () => {
  it('names the package manager whose form of the command the page shows', () => {
    expect(copiedFor(commandsFor('init'), page('pnpm'))).toEqual({
      text: 'pnpm dlx @visual-check/cli init',
      packageManager: 'pnpm',
    })
    expect(copiedFor(commandsFor('check'), page(null))).toEqual({ text: 'npm run visual:check', packageManager: 'npm' })
  })

  it('names none for a text that is the same in every package manager', () => {
    expect(copiedFor('export const Primary = {}', page('yarn'))).toEqual({
      text: 'export const Primary = {}',
      packageManager: null,
    })
  })
})
