import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  fillPackageVersions,
  formatNodeVersion,
  formatStorybookVersions,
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

describe('formatStorybookVersions', () => {
  it('strips carets, prereleases and trailing .0s, and joins the last with "or"', () => {
    expect(formatStorybookVersions('^9.1.0 || ^10.0.0 || ^11.0.0-0')).toBe('9.1, 10 or 11')
  })

  it('writes a single version as it is', () => {
    expect(formatStorybookVersions('^10.2.0')).toBe('10.2')
  })

  it.each(['>=9.1.0', '^9.1 || ^10.0.0', '^9.1.0 | ^10.0.0', ''])('throws on %j', (range) => {
    expect(() => formatStorybookVersions(range)).toThrow(/isn't \^X.Y.Z/)
  })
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

describe('readPackageVersions', () => {
  it("reads the repo's packages and the next major past the CLI's range", () => {
    const read = readPackageVersions(join(import.meta.dirname, '../../../../..'))
    const major = Number(read.cliBrowserRange.replace('^', '').split('.')[0])

    expect(read.browserImage).toBe(`ghcr.io/visual-check/chromium:${read.browserVersion}`)
    expect(read.browserImageDigest).toMatch(/^sha256:[0-9a-f]{64}$/)
    expect(read.nextBrowserMajor).toBe(`${major + 1}.0.0`)
    expect(read.nodeVersion).toMatch(/^\d+\.\d+(\.\d+)?$/)
    expect(read.storybookVersions).toMatch(/^[\d.]+(, [\d.]+)* or [\d.]+$/)
  })
})
