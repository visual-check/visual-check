import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'

const packageFolder = fileURLToPath(new URL('..', import.meta.url))
const { version, dependencies, peerDependencies } = JSON.parse(
  readFileSync(join(packageFolder, 'package.json'), 'utf8'),
) as {
  version: string
  dependencies: Record<string, string>
  peerDependencies: { '@visual-check/chromium': string }
}
/**
 * The browser major the CLI suggests installing: the newest in its peer range.
 */
const browserMajor = peerDependencies['@visual-check/chromium'].match(/\^(\d+)\.0\.0\s*$/)?.[1]
const temporaryFolders: string[] = []

/**
 * A well-formed `chromium.json` for the fake browser package.
 */
const chromiumJson = {
  chromium: '157.0.8103.78',
  image: { tag: 'ghcr.io/visual-check/chromium:157.0.0', digest: `sha256:${'0'.repeat(64)}` },
  headlessShell: '/opt/chrome-headless-shell/chrome-headless-shell',
  sha256: {
    linux64: '1'.repeat(64),
    'linux-arm64': '2'.repeat(64),
    'mac-x64': '3'.repeat(64),
    'mac-arm64': '4'.repeat(64),
    win64: '5'.repeat(64),
  },
}

/**
 * Copies the built CLI into a fresh temporary folder, so module resolution can't reach the workspace's node_modules
 * beyond the CLI's own dependencies, which the binary loads when it starts.
 * When `browserVersion` is given, also installs a fake browser package of that version there, with `manifest` over its
 * `package.json` and `chromium` as its `chromium.json`.
 */
function setUp(
  browserVersion?: string,
  manifest: Record<string, unknown> = {},
  chromium: Record<string, unknown> = chromiumJson,
): string {
  const folder = mkdtempSync(join(tmpdir(), 'visual-check-'))

  temporaryFolders.push(folder)
  // The config search stops at the `.git` folder, so it can't find a config above the temporary folder.
  mkdirSync(join(folder, '.git'))
  writeFileSync(join(folder, '.git', 'HEAD'), 'ref: refs/heads/main\n')
  cpSync(join(packageFolder, 'dist'), join(folder, 'dist'), { recursive: true })
  cpSync(join(packageFolder, 'package.json'), join(folder, 'package.json'))
  // The binary loads its dependencies when it starts, so they are the only packages the copy gets from the workspace.
  mkdirSync(join(folder, 'node_modules'))

  for (const dependency of Object.keys(dependencies)) {
    symlinkSync(realpathSync(join(packageFolder, 'node_modules', dependency)), join(folder, 'node_modules', dependency))
  }

  if (browserVersion !== undefined) {
    const browserFolder = join(folder, 'node_modules', '@visual-check', 'chromium')

    mkdirSync(browserFolder, { recursive: true })
    writeFileSync(
      join(browserFolder, 'package.json'),
      JSON.stringify({
        name: '@visual-check/chromium',
        version: browserVersion,
        exports: { '.': './chromium.json', './package.json': './package.json' },
        ...manifest,
      }),
    )
    writeFileSync(join(browserFolder, 'chromium.json'), JSON.stringify(chromium))
  }

  return folder
}

/**
 * Runs the copied binary in the temporary folder, with `test` unless the case gives arguments. The user agent is unset
 * unless the case gives one, because Vitest runs under pnpm. NODE_PATH is unset too, because pnpm points it at the
 * workspace's node_modules, and so is `GITHUB_STEP_SUMMARY`, so no run writes the step summary of a CI job.
 */
function run(folder: string, options: { arguments?: string[]; userAgent?: string; ci?: boolean } = {}) {
  const environment = { ...process.env }

  delete environment.npm_config_user_agent
  delete environment.NODE_PATH
  delete environment.GITHUB_STEP_SUMMARY

  if (options.userAgent !== undefined) {
    environment.npm_config_user_agent = options.userAgent
  }

  if (options.ci === true) {
    environment.CI = 'true'
  }

  return spawnSync(process.execPath, [join(folder, 'dist', 'bin.js'), ...(options.arguments ?? ['test'])], {
    encoding: 'utf8',
    cwd: folder,
    env: environment,
  })
}

afterEach(() => {
  for (const folder of temporaryFolders.splice(0)) {
    rmSync(folder, { recursive: true, force: true })
  }
})

describe('browser package check', () => {
  it('does not run for init', () => {
    const result = run(setUp(), { arguments: ['init'] })

    // init's own checks stop it in a folder without a terminal or a Storybook, and none of them is about the browser.
    expect(result.status).toBe(2)
    expect(result.stderr).toBe(
      "visual-check init asks questions, and there's no terminal to ask them in. Run it in a terminal, or pass --yes to take every default.\n" +
        'visual-check init found no Storybook: git lists no .storybook/main file (.ts, .js, .mjs, .cjs, .mts or .cts), and no script in package.json passes -c to storybook. Add Storybook, then run visual-check init again.\n',
    )
  })

  it('exits 2 and names the npm install command when the package is missing', () => {
    const result = run(setUp())

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("isn't installed")
    expect(result.stderr).toContain(`npm install --save-dev @visual-check/chromium@${browserMajor}`)
  })

  it('exits 2 and names the version and the command when the package is out of range', () => {
    const result = run(setUp('156.0.0'))

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('156.0.0')
    expect(result.stderr).toContain(`npm install --save-dev @visual-check/chromium@${browserMajor}`)
  })

  it('passes the check for a version in range', () => {
    const result = run(setUp('157.2.1'))

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('No visual-check.config.ts')
  })

  it('writes the pnpm command for a pnpm user agent', () => {
    const result = run(setUp(), { userAgent: 'pnpm/9.12.3 npm/? node/v22.23.1 darwin arm64' })

    expect(result.status).toBe(2)
    expect(result.stderr).toContain(`pnpm add --save-dev @visual-check/chromium@${browserMajor}`)
  })

  it('exits 2 when the package has no version', () => {
    const result = run(setUp('1.0.0', { version: undefined }))

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("can't be read")
    expect(result.stderr).toContain('its package.json has no version')
  })

  it('exits 2 naming the field and the fix when chromium.json is malformed, before looking for a config', () => {
    const result = run(setUp('157.0.0', {}, { ...chromiumJson, image: { tag: chromiumJson.image.tag } }))

    expect(result.status).toBe(2)
    expect(result.stderr).toBe(
      "The browser package @visual-check/chromium can't be read: its chromium.json has no valid image.digest: " +
        'it must be sha256: and 64 hex digits, and it is missing.\n' +
        `Reinstall it: npm install --save-dev @visual-check/chromium@${browserMajor}\n`,
    )
  })

  it('exits 2 when the package does not export its chromium.json', () => {
    const result = run(setUp('157.0.0', { exports: { './package.json': './package.json' } }))

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("The browser package @visual-check/chromium can't be read:")
    expect(result.stderr).toContain(`Reinstall it: npm install --save-dev @visual-check/chromium@${browserMajor}`)
  })

  it('exits 2 when the package does not export its package.json', () => {
    const result = run(setUp('157.0.0', { exports: {} }))

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("can't be read")
  })

  it('exits 2 with the CI message for update in CI, before the browser package check', () => {
    const result = run(setUp(), { arguments: ['update'], ci: true })

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('visual-check update only runs locally')
    expect(result.stderr).not.toContain("isn't installed")
  })

  it('prints the version for --version without the package', () => {
    const result = run(setUp(), { arguments: ['--version'] })

    expect(result.status).toBe(0)
    expect(result.stdout).toBe(`${version}\n`)
  })
})
