import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// The browser page's `apt-get install` list copies package names from the browser image's Dockerfile. This fails when
// the Dockerfile drops or renames one, so the page gets the same change.
const root = join(import.meta.dirname, '../../../../..')
const read = (path: string) => readFileSync(join(root, path), 'utf8')

it("installs on the browser page only packages the browser image's Dockerfile installs", () => {
  const command = /^sudo apt-get install --no-install-recommends (.+)$/m.exec(
    read('apps/docs/content/docs/(reference)/browser.mdx'),
  )
  const dockerfile = read('packages/chromium/image/Dockerfile').split(/\s+/)
  const packages = command?.[1]?.split(' ') ?? []

  expect(packages.length).toBeGreaterThan(10)
  expect(packages.filter((name) => !dockerfile.includes(name))).toEqual([])
})
