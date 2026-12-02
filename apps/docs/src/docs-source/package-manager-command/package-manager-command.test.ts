import { describe, expect, it } from 'vitest'
import { commandIn } from './package-manager-command'

describe('commandIn', () => {
  it.each([
    ['npm', 'npx @visual-check/cli init'],
    ['pnpm', 'pnpm dlx @visual-check/cli init'],
    ['yarn', 'yarn dlx @visual-check/cli init'],
    ['bun', 'bunx @visual-check/cli init'],
  ] as const)('runs a package with %s', (packageManager, expected) => {
    expect(commandIn(packageManager, 'npx @visual-check/cli init')).toBe(expected)
  })

  it.each([
    ['npm', 'npm run visual:check -- --all'],
    ['pnpm', 'pnpm visual:check --all'],
    ['yarn', 'yarn visual:check --all'],
    ['bun', 'bun run visual:check --all'],
  ] as const)('runs a script and passes its arguments with %s', (packageManager, expected) => {
    expect(commandIn(packageManager, 'npm run visual:check -- --all')).toBe(expected)
  })

  it.each([
    ['npm', 'npm install --save-dev --save-exact @visual-check/chromium@157.0.0'],
    ['pnpm', 'pnpm add --save-dev --save-exact @visual-check/chromium@157.0.0'],
    ['yarn', 'yarn add --dev --exact @visual-check/chromium@157.0.0'],
    ['bun', 'bun add --dev --exact @visual-check/chromium@157.0.0'],
  ] as const)('adds a dev dependency at its exact version with %s', (packageManager, expected) => {
    expect(commandIn(packageManager, 'npm install --save-dev --save-exact @visual-check/chromium@157.0.0')).toBe(
      expected,
    )
  })

  it('converts each line and keeps a line it has no form for', () => {
    expect(commandIn('pnpm', 'npm run visual:update\ngit add .visual-check')).toBe(
      'pnpm visual:update\ngit add .visual-check',
    )
  })
})
