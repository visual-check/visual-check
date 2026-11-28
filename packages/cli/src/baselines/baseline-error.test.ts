import { describe, expect, it } from 'vitest'
import { baselineDecodeErrorOf } from './baseline-error.js'

/**
 * A Git LFS pointer file, as a checkout without the LFS objects holds in place of a baseline.
 */
const lfsPointer = new TextEncoder().encode(
  'version https://git-lfs.github.com/spec/v1\n' +
    'oid sha256:4d7a214614ab2935c943f9e0ff69d22eadbb8f32b1258daaa5e2ca24d17e2393\n' +
    'size 12345\n',
)

describe('baselineDecodeErrorOf', () => {
  it('says a Git LFS pointer is one, in place of the decoder reason', () => {
    const error = baselineDecodeErrorOf('/b/a.png', lfsPointer, new Error('unsupported image format'))

    expect(error).toMatchObject({
      action: 'decode',
      path: '/b/a.png',
      reason: "it's a Git LFS pointer, not a PNG file",
      lfsPointer: true,
    })
  })

  it("keeps the decoder's reason for any other file", () => {
    const bytes = new TextEncoder().encode('not a PNG file')
    const error = baselineDecodeErrorOf('/b/a.png', bytes, new Error('unsupported image format'))

    expect(error).toMatchObject({ action: 'decode', reason: 'unsupported image format', lfsPointer: false })
  })

  it.each([
    ['an empty file', ''],
    ['a cut-off pointer line', 'version https://git-lfs'],
    ['another spec version', 'version https://git-lfs.github.com/spec/v2\n'],
    ['the pointer line further in', ' version https://git-lfs.github.com/spec/v1\n'],
  ])('takes %s for no pointer', (_, text) => {
    const error = baselineDecodeErrorOf('/b/a.png', new TextEncoder().encode(text), new Error('bad png'))

    expect(error.lfsPointer).toBe(false)
  })
})
