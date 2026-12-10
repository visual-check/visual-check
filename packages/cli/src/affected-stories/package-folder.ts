import { access } from 'node:fs/promises'
import { isAbsolute, join, posix, relative, sep } from 'node:path'

/**
 * Tells whether a file is there.
 */
async function exists(path: string): Promise<boolean> {
  try {
    await access(path)

    return true
  } catch {
    return false
  }
}

/**
 * Gives a function that finds the package a changed file belongs to: the nearest folder, from the file's own folder up
 * to the root, that holds a `package.json` on disk, relative to the root, `/`-separated, and `.` for the root itself.
 * A `package.json` belongs to its own folder, even when it's deleted. A file with no `package.json` above it belongs
 * to the root. The function remembers each folder it looked at.
 */
export function packageFolderFinder(root: string): (file: string) => Promise<string> {
  const holdsManifest = new Map<string, Promise<boolean>>()

  /**
   * Tells whether a root-relative folder holds a `package.json`, looking once per folder.
   */
  const holdsManifestIn = (folder: string): Promise<boolean> => {
    let answer = holdsManifest.get(folder)

    if (answer === undefined) {
      answer = exists(join(root, folder, 'package.json'))
      holdsManifest.set(folder, answer)
    }

    return answer
  }

  return async (file) => {
    let folder = posix.dirname(file)

    if (posix.basename(file).toLowerCase() === 'package.json') {
      return folder
    }

    while (folder !== '.' && !(await holdsManifestIn(folder))) {
      folder = posix.dirname(folder)
    }

    return folder
  }
}

/**
 * Gives the folder of the project the config file belongs to, which Fallow reads the graph from: the outermost folder,
 * from the config file's folder up to the root, that holds a `package.json`, relative to the root, `/`-separated, and
 * `.` for the root itself. It's the root when no such folder holds one, or the config file's folder is outside the
 * root. A project whose workspace sits below git's top level, such as `frontend/`, gets its own folder, where Fallow
 * finds the workspace's packages.
 */
export async function projectFolderOf(root: string, configFolder: string): Promise<string> {
  let folder = relative(root, configFolder).split(sep).join('/') || '.'

  if (folder === '..' || folder.startsWith('../') || isAbsolute(folder) || (await exists(join(root, 'package.json')))) {
    return '.'
  }

  let outermost = '.'

  while (folder !== '.') {
    if (await exists(join(root, folder, 'package.json'))) {
      outermost = folder
    }

    folder = posix.dirname(folder)
  }

  return outermost
}
