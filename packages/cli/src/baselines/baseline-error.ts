import { systemReasonOf } from '../system-error/system-reason.js'

/**
 * What failed: reading a baseline, decoding it as a PNG file, writing it or deleting it, or listing the baselines
 * folder.
 */
type BaselineAction = 'read' | 'decode' | 'write' | 'delete' | 'list'

/**
 * A baseline that is there couldn't be read or decoded, a baseline couldn't be written or deleted, such as for a
 * folder that isn't writable or a full disk, or the baselines folder couldn't be listed.
 *
 * @public
 */
export class BaselineError extends Error {
  /**
   * The class's name, so a stack trace or a log line reads `BaselineError`.
   */
  override name = 'BaselineError'

  /**
   * What failed.
   */
  readonly action: BaselineAction

  /**
   * The baseline's path, or the baselines folder's when it couldn't be listed.
   */
  readonly path: string

  /**
   * The operating system's reason, such as `EACCES: permission denied`, or the decoder's.
   */
  readonly reason: string

  /**
   * What the path is, as a message names it: `the baselines folder` when it couldn't be listed, else `the baseline`.
   */
  readonly subject: string

  /**
   * Whether the baseline couldn't be decoded because it's a Git LFS pointer, as a checkout without the LFS objects
   * holds.
   */
  readonly lfsPointer: boolean

  /**
   * Keeps what failed, the path, the reason the error that caused it gives, and whether the baseline is a Git LFS
   * pointer.
   */
  constructor(action: BaselineAction, path: string, cause: unknown, lfsPointer = false) {
    const reason = systemReasonOf(cause)
    const subject = action === 'list' ? 'the baselines folder' : 'the baseline'

    super(`Couldn't ${action} ${subject} ${path}: ${reason}.`, { cause })
    this.action = action
    this.path = path
    this.reason = reason
    this.subject = subject
    this.lfsPointer = lfsPointer
  }
}

/**
 * The first line of every Git LFS pointer file.
 */
const lfsPointerStart = new TextEncoder().encode('version https://git-lfs.github.com/spec/v1')

/**
 * Whether a file starts as a Git LFS pointer does.
 */
function isLfsPointer(bytes: Uint8Array): boolean {
  return bytes.length >= lfsPointerStart.length && lfsPointerStart.every((byte, index) => bytes[index] === byte)
}

/**
 * Gives the error for a baseline at `path` that couldn't be decoded, from its bytes and the decoder's error. A Git LFS
 * pointer says it's one in place of the decoder's reason.
 *
 * @public
 */
export function baselineDecodeErrorOf(path: string, bytes: Uint8Array, decoderError: Error): BaselineError {
  if (!isLfsPointer(bytes)) {
    return new BaselineError('decode', path, decoderError)
  }

  const cause = new Error("it's a Git LFS pointer, not a PNG file", { cause: decoderError })

  return new BaselineError('decode', path, cause, true)
}
