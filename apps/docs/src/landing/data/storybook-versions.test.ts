import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'
import { supportedStorybooks } from './storybook-versions'

// The CLI's range, read as text from its source: the docs app doesn't depend on the CLI, so it can't import it.
const cliSource = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../../../../packages/cli/src/storybook/storybook-version.ts'),
  'utf8',
)

it('lists the Storybook versions the CLI supports, from its minimum to its newest major', () => {
  const minimum = /const minimumVersion = \{ major: (\d+), minor: (\d+) \}/.exec(cliSource)
  const newest = /export const newestSupportedMajor = (\d+)/.exec(cliSource)
  const major = Number(minimum?.[1])
  const majors = Array.from({ length: Number(newest?.[1]) - major }, (_, index) => String(major + 1 + index))

  expect(minimum).not.toBeNull()
  expect(newest).not.toBeNull()
  expect(supportedStorybooks).toEqual([`${major}.${minimum?.[2]}`, ...majors])
})
