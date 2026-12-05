import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, describe, expect, it } from 'vitest'
import { findLatestRelease, olderReleaseWarningOf } from './latest-release.js'
import { textOf } from './segment.js'

/**
 * The servers the tests started, closed after each test.
 */
const servers: Server[] = []

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map((server) => {
      server.closeAllConnections()

      return new Promise((resolve) => server.close(resolve))
    }),
  )
})

/**
 * Starts a registry that answers each request with `status` and `body`, or never answers when `body` is `undefined`.
 * Gives its URL and the paths it was asked for.
 */
async function registryOf(status: number, body: string | undefined): Promise<{ url: string; paths: string[] }> {
  const paths: string[] = []
  const server = createServer((request, response) => {
    paths.push(request.url ?? '')

    if (body !== undefined) {
      response.writeHead(status, { 'content-type': 'application/json' }).end(body)
    }
  })

  servers.push(server)
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))

  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, paths }
}

describe('findLatestRelease', () => {
  it("gives the latest dist-tag of the CLI's package", async () => {
    const registry = await registryOf(200, JSON.stringify({ latest: '0.2.3', next: '0.3.0-beta.1' }))

    expect(await findLatestRelease(registry.url)).toBe('0.2.3')
    expect(registry.paths).toEqual(['/-/package/@visual-check/cli/dist-tags'])
  })

  it.each([
    ['an error status', 404, '{"error":"not found"}'],
    ['a body that is no JSON', 200, 'not json'],
    ['no latest tag', 200, '{"next":"0.3.0"}'],
    ['a latest tag that is no string', 200, '{"latest":3}'],
  ])('gives undefined for %s', async (_case, status, body) => {
    const registry = await registryOf(status, body)

    expect(await findLatestRelease(registry.url)).toBeUndefined()
  })

  it('gives undefined when nothing answers at the registry', async () => {
    const registry = await registryOf(200, '{}')

    await Promise.all(servers.splice(0).map((server) => new Promise((resolve) => server.close(resolve))))

    expect(await findLatestRelease(registry.url)).toBeUndefined()
  })

  it("gives undefined when the registry doesn't answer in time", async () => {
    const registry = await registryOf(200, undefined)

    expect(await findLatestRelease(registry.url, 50)).toBeUndefined()
  })
})

describe('olderReleaseWarningOf', () => {
  it('warns when a newer release is out, and points to the release-age settings', () => {
    const warning = olderReleaseWarningOf('0.1.2', '0.2.3')

    expect(warning).toEqual([
      'Warning: this is visual-check 0.1.2, and the latest release is 0.2.3. A release-age setting, such as ',
      { code: 'min-release-age' },
      " in npm's config, can make ",
      { code: 'npx' },
      ' run an older release. To set up the latest, see ',
      { code: 'https://visual-check.vercel.app/docs/getting-started#release-age-settings' },
      '.',
    ])
    expect(warning === undefined ? undefined : textOf(warning)).toBe(
      "Warning: this is visual-check 0.1.2, and the latest release is 0.2.3. A release-age setting, such as min-release-age in npm's config, can make npx run an older release. To set up the latest, see https://visual-check.vercel.app/docs/getting-started#release-age-settings.",
    )
  })

  it.each([
    ['0.2.3', '0.10.0'],
    ['1.9.9', '2.0.0'],
    ['1.2.3', '1.2.4'],
  ])('warns for %s when %s is the latest', (version, latest) => {
    expect(olderReleaseWarningOf(version, latest)).toBeDefined()
  })

  it.each([
    ['the latest release', '0.2.3', '0.2.3'],
    ['a version newer than the latest', '0.3.0', '0.2.3'],
    ['a minor newer than the latest', '0.10.0', '0.9.0'],
    ['no latest release', '0.2.3', undefined],
    ['a prerelease', '0.3.0-beta.1', '0.2.3'],
    ['a latest tag that is no plain version', '0.2.3', '0.3.0-rc.1'],
  ])('says nothing for %s', (_case, version, latest) => {
    expect(olderReleaseWarningOf(version, latest)).toBeUndefined()
  })
})
