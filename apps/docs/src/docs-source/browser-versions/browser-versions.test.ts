import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  type BrowserVersions,
  fillBrowserVersions,
  readBrowserVersions,
  remarkBrowserVersions,
} from './browser-versions'

const versions: BrowserVersions = {
  browserVersion: '157.0.0',
  chromiumVersion: '157.0.8103.78',
  browserImage: 'ghcr.io/visual-check/chromium:157.0.0',
  browserImageDigest: 'sha256:abc',
  cliBrowserRange: '^157.0.0',
  nextBrowserMajor: '158.0.0',
}

describe('fillBrowserVersions', () => {
  it('fills every placeholder', () => {
    expect(fillBrowserVersions('FROM %browserImage%@%browserImageDigest%', versions)).toBe(
      'FROM ghcr.io/visual-check/chromium:157.0.0@sha256:abc',
    )
  })

  it('leaves a Windows variable and a lone percent as they are', () => {
    expect(fillBrowserVersions('%LOCALAPPDATA% at 50% and %browserVersion%', versions)).toBe(
      '%LOCALAPPDATA% at 50% and 157.0.0',
    )
  })

  it('throws on an unknown placeholder, naming it', () => {
    expect(() => fillBrowserVersions('%browserVerson%', versions)).toThrow(/%browserVerson%/)
  })
})

describe('remarkBrowserVersions', () => {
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

    remarkBrowserVersions(versions)(tree)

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

describe('readBrowserVersions', () => {
  it("reads the repo's browser package and the next major past the CLI's range", () => {
    const read = readBrowserVersions(join(import.meta.dirname, '../../../../..'))
    const major = Number(read.cliBrowserRange.replace('^', '').split('.')[0])

    expect(read.browserImage).toBe(`ghcr.io/visual-check/chromium:${read.browserVersion}`)
    expect(read.browserImageDigest).toMatch(/^sha256:[0-9a-f]{64}$/)
    expect(read.nextBrowserMajor).toBe(`${major + 1}.0.0`)
  })
})
