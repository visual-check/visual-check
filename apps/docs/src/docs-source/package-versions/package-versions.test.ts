import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  fillPackageVersions,
  formatNextBrowserMajor,
  formatNodeVersion,
  formatPeerVersions,
  formatUbuntuVersion,
  type PackageVersions,
  readPackageVersions,
  remarkPackageVersions,
} from './package-versions'

const versions: PackageVersions = {
  browserVersion: '157.0.0',
  chromiumVersion: '157.0.8103.78',
  browserImage: 'ghcr.io/visual-check/chromium:157.0.0',
  browserImageDigest: 'sha256:abc',
  cliBrowserRange: '^157.0.0',
  nextBrowserMajor: '158.0.0',
  nodeVersion: '22.17',
  storybookVersions: '9.1, 10 or 11',
  addonStorybookVersions: '10',
  reactVersions: '18 and 19',
  vueVersions: '3',
  angularVersions: '18 and later',
  ubuntuVersion: '24.04',
}

describe('formatNodeVersion', () => {
  it('drops a .0 patch', () => {
    expect(formatNodeVersion('>=22.17.0')).toBe('22.17')
  })

  it('keeps any other patch', () => {
    expect(formatNodeVersion('>=22.17.1')).toBe('22.17.1')
  })

  it.each(['^22.17.0', '>=22', '>=22.17.0 <25', ''])('throws on %j', (range) => {
    expect(() => formatNodeVersion(range)).toThrow(/isn't >=X.Y.Z/)
  })
})

describe('formatPeerVersions', () => {
  it('strips carets, prereleases and trailing .0s, and joins the last with "or"', () => {
    expect(formatPeerVersions('@visual-check/storybook', 'Storybook', '^9.1.0 || ^10.0.0 || ^11.0.0-0')).toBe(
      '9.1, 10 or 11',
    )
  })

  it('joins with "and" when asked', () => {
    expect(formatPeerVersions('@visual-check/storybook', 'React', '^18.0.0 || ^19.0.0', 'and')).toBe('18 and 19')
  })

  it('writes a single version as it is', () => {
    expect(formatPeerVersions('@visual-check/storybook', 'Vue', '^3.0.0', 'and')).toBe('3')
    expect(formatPeerVersions('@visual-check/storybook', 'Storybook', '^10.2.0')).toBe('10.2')
  })

  it('writes a >= range as "and later"', () => {
    expect(formatPeerVersions('@visual-check/storybook', 'Angular', '>=18.0.0', 'and')).toBe('18 and later')
    expect(formatPeerVersions('@visual-check/storybook', 'Angular', '>=18.1.0', 'and')).toBe('18.1 and later')
  })

  it.each(['>=9.1', '>=18.0.0 <20', '^9.1 || ^10.0.0', '^9.1.0 | ^10.0.0', '~3.0.0', ''])(
    'throws on %j, naming the package',
    (range) => {
      expect(() => formatPeerVersions('@visual-check/storybook', 'Vue', range)).toThrow(
        /@visual-check\/storybook's Vue range, .* isn't \^X.Y.Z/,
      )
    },
  )
})

describe('formatUbuntuVersion', () => {
  it("reads the release from the base image's ARG", () => {
    expect(formatUbuntuVersion(`# comment\nARG UBUNTU=ubuntu:24.04@sha256:${'a'.repeat(64)}\nFROM \${UBUNTU}`)).toBe(
      '24.04',
    )
  })

  it.each(['ARG UBUNTU=ubuntu:24.04', 'ARG UBUNTU=debian:12@sha256:abc', 'FROM ubuntu:24.04@sha256:abc', ''])(
    'throws on %j',
    (dockerfile) => {
      expect(() => formatUbuntuVersion(dockerfile)).toThrow(/ARG UBUNTU/)
    },
  )
})

describe('fillPackageVersions', () => {
  it('fills every placeholder', () => {
    expect(fillPackageVersions('FROM %browserImage%@%browserImageDigest%', versions)).toBe(
      'FROM ghcr.io/visual-check/chromium:157.0.0@sha256:abc',
    )
  })

  it('leaves a Windows variable and a lone percent as they are', () => {
    expect(fillPackageVersions('%LOCALAPPDATA% at 50% and %browserVersion%', versions)).toBe(
      '%LOCALAPPDATA% at 50% and 157.0.0',
    )
  })

  it('throws on an unknown placeholder, naming it', () => {
    expect(() => fillPackageVersions('%browserVerson%', versions)).toThrow(/%browserVerson%/)
  })
})

describe('remarkPackageVersions', () => {
  it('fills text, inline code and code blocks, and nothing else', () => {
    const tree = {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            { type: 'text', value: 'Chromium %chromiumVersion%' },
            { type: 'inlineCode', value: '%browserVersion%' },
          ],
        },
        { type: 'code', value: 'image: %browserImage%' },
        { type: 'html', value: '%browserVersion%' },
      ],
    }

    remarkPackageVersions(versions)(tree)

    expect(tree.children).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'Chromium 157.0.8103.78' },
          { type: 'inlineCode', value: '157.0.0' },
        ],
      },
      { type: 'code', value: 'image: ghcr.io/visual-check/chromium:157.0.0' },
      { type: 'html', value: '%browserVersion%' },
    ])
  })
})

describe('formatNextBrowserMajor', () => {
  it('gives the major past a single one', () => {
    expect(formatNextBrowserMajor('^157.0.0')).toBe('158.0.0')
  })

  it('gives the major past the highest of several', () => {
    expect(formatNextBrowserMajor('^157.0.0 || ^158.0.0')).toBe('159.0.0')
  })

  it("throws for a range that isn't ^N.0.0 joined by ||", () => {
    expect(() => formatNextBrowserMajor('>=157')).toThrow(
      `The CLI's range for @visual-check/chromium, ">=157", isn't one or more ^<major>.0.0 joined by ||.`,
    )
    expect(() => formatNextBrowserMajor('')).toThrow("isn't one or more ^<major>.0.0")
  })
})

describe('readPackageVersions', () => {
  it("reads the repo's packages and the next major past the CLI's range", () => {
    const read = readPackageVersions(join(import.meta.dirname, '../../../../..'))

    expect(read.browserImage).toBe(`ghcr.io/visual-check/chromium:${read.browserVersion}`)
    expect(read.browserImageDigest).toMatch(/^sha256:[0-9a-f]{64}$/)
    expect(read.nextBrowserMajor).toBe(formatNextBrowserMajor(read.cliBrowserRange))
    expect(read.nodeVersion).toMatch(/^\d+\.\d+(\.\d+)?$/)
    expect(read.storybookVersions).toMatch(/^[\d.]+(, [\d.]+)* or [\d.]+$/)
    expect(read.addonStorybookVersions).toMatch(/^[\d.]+((, [\d.]+)* or [\d.]+)?$/)
    expect(read.ubuntuVersion).toMatch(/^\d+\.\d+$/)
  })
})
