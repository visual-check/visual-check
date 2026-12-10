import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { repoRoot } from '../workspace/manifests.ts'

/**
 * A tracked baseline: the `filter` attribute Git gives it, `lfs` when Git LFS should store it, and whether the blob in
 * the index is an LFS pointer.
 *
 * @public
 */
export interface BaselineStorage {
  /**
   * The path from the repository root.
   */
  path: string
  /**
   * The `filter` attribute's value, such as `lfs`, `unspecified` or `unset`.
   */
  filter: string
  /**
   * Whether the index holds an LFS pointer for the path, not the image's bytes.
   */
  isPointer: boolean
}

/**
 * The docs' CI example keeps its baselines in plain git: its workflows are copies of the CI guide's YAML.
 */
const plainGitFolder = 'apps/docs/examples/'

/**
 * What every LFS pointer file starts with.
 */
const pointerPrefix = 'version https://git-lfs.github.com/spec/v1'

/**
 * Lists the baselines that Git stores itself instead of in LFS, leaving out the docs' CI example. A baseline is plain
 * when its attribute isn't `lfs`, or when the attribute says `lfs` but the index holds the image, as after a `git add`
 * without Git LFS installed.
 *
 * @public
 */
export function findPlainGitBaselines(baselines: readonly BaselineStorage[]): string[] {
  return baselines
    .filter(({ path }) => !path.startsWith(plainGitFolder))
    .filter(({ filter, isPointer }) => filter !== 'lfs' || !isPointer)
    .map(({ path }) => path)
}

/**
 * Says which baselines are in plain git and how to fix that, or an empty string when there are none.
 *
 * @public
 */
export function explainPlainGitBaselines(paths: readonly string[]): string {
  if (paths.length === 0) {
    return ''
  }

  return [
    `${paths.length} baseline(s) are stored in plain git, not in Git LFS:`,
    ...paths.map((path) => `  ${path}`),
    'Install Git LFS, run `git lfs install` once, then `git add --renormalize <path>` for each.',
  ].join('\n')
}

/**
 * Reads how Git stores each baseline PNG it tracks, by asking Git: the `filter` attribute, and the start of the blob in
 * the index, with one `git cat-file --batch` for all of them.
 *
 * @public
 */
export function readBaselineStorage(root: URL = repoRoot): BaselineStorage[] {
  const cwd = fileURLToPath(root)
  const run = (args: string[], input?: string): Buffer =>
    execFileSync('git', args, { cwd, input, maxBuffer: 1024 * 1024 * 1024 })

  // `<mode> <oid> <stage>\t<path>` for each path, NUL-separated.
  const entries = run(['ls-files', '-s', '-z', ':(glob)**/.visual-check/baselines/*.png'])
    .toString('utf8')
    .split('\0')
    .filter((entry) => entry !== '')
    .map((entry) => {
      const [info = '', path = ''] = entry.split('\t')

      return { oid: info.split(' ')[1] ?? '', path }
    })

  if (entries.length === 0) {
    return []
  }

  // With `-z` each result is `<path>\0<attribute>\0<value>\0`.
  const fields = run(['check-attr', '-z', '--stdin', 'filter'], entries.map(({ path }) => `${path}\0`).join(''))
    .toString('utf8')
    .split('\0')
  const filters = new Map(entries.map(({ path }, index) => [path, fields[index * 3 + 2] ?? '']))

  const pointers = readPointerOids(
    run(['cat-file', '--batch'], `${[...new Set(entries.map(({ oid }) => oid))].join('\n')}\n`),
  )

  return entries.map(({ path, oid }) => ({ path, filter: filters.get(path) ?? '', isPointer: pointers.has(oid) }))
}

/**
 * Finds the blobs in `git cat-file --batch`'s output, `<oid> <type> <size>\n<content>\n` each, that start like an LFS
 * pointer.
 */
function readPointerOids(output: Buffer): Set<string> {
  const pointers = new Set<string>()
  let offset = 0

  while (offset < output.length) {
    const lineEnd = output.indexOf('\n', offset)
    const [oid = '', , size = '0'] = output.toString('utf8', offset, lineEnd).split(' ')
    const start = lineEnd + 1

    if (output.toString('utf8', start, start + pointerPrefix.length) === pointerPrefix) {
      pointers.add(oid)
    }

    offset = start + Number(size) + 1
  }

  return pointers
}
