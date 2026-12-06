import { describe, expect, it } from 'vitest'
import type { PackageManager } from './package-manager.js'
import {
  type NxStartInput,
  nxProjectNameOf,
  nxStartOf,
  nxStorybookPluginTargetOf,
  portOfStart,
  runDirOf,
  type StartWorkspace,
  type StorybookStart,
  startCommandOf,
  startWorkspaceOf,
  storybookDevCommandOf,
} from './storybook-start.js'
import type { PackageManagerLists } from './workspace.js'

/**
 * A `project.json` named `name`, if given, whose `storybook` target has `options`.
 */
function projectJson(options: Record<string, unknown>, name?: string): Record<string, unknown> {
  return { name, targets: { storybook: { executor: '@nx/storybook:storybook', options } } }
}

/**
 * What `nxStartOf` reads for the `.storybook` of the package `libs/ui`, which has no `package.json` and no Storybook
 * plugin, with `overrides`.
 */
function inputOf(overrides: Partial<NxStartInput>): NxStartInput {
  return {
    projectJson: undefined,
    packageName: undefined,
    hasManifest: false,
    folderName: 'ui',
    packageDir: 'libs/ui',
    configDir: 'libs/ui/.storybook',
    inferredTarget: undefined,
    targetDefaults: undefined,
    ...overrides,
  }
}

describe('nxStartOf', () => {
  it('reads the project name and port of the storybook target', () => {
    expect(nxStartOf(inputOf({ projectJson: projectJson({ port: 4400 }, 'ui-lib') }))).toEqual({
      kind: 'nx',
      project: 'ui-lib',
      target: 'storybook',
      port: 4400,
      dir: '.',
    })
  })

  it("takes the package's name, then the folder name, when project.json has none", () => {
    const json = projectJson({})

    expect(nxStartOf(inputOf({ projectJson: json, packageName: '@acme/ui' }))).toMatchObject({ project: '@acme/ui' })
    expect(nxStartOf(inputOf({ projectJson: json }))).toMatchObject({ project: 'ui' })
  })

  it.each([0, 70000, 6006.5, '6006'])('has no port for %j', (port) => {
    expect(nxStartOf(inputOf({ projectJson: projectJson({ port }) }))).toMatchObject({ kind: 'nx', port: undefined })
  })

  it('serves the config folder its configDir option names, relative to the root', () => {
    const json = projectJson({ configDir: './libs/ui/docs/.storybook/' })

    expect(nxStartOf(inputOf({ projectJson: json, configDir: 'libs/ui/docs/.storybook' }))).toMatchObject({
      kind: 'nx',
    })
    expect(nxStartOf(inputOf({ projectJson: json }))).toBeUndefined()
  })

  it("serves the package's .storybook without a configDir option", () => {
    const json = projectJson({})

    expect(nxStartOf(inputOf({ projectJson: json }))).toMatchObject({ kind: 'nx' })
    expect(nxStartOf(inputOf({ projectJson: json, configDir: 'libs/ui/docs/.storybook' }))).toBeUndefined()
    expect(
      nxStartOf(inputOf({ projectJson: json, folderName: 'web', packageDir: '.', configDir: '.storybook' })),
    ).toMatchObject({ project: 'web' })
  })

  it.each([
    ['no project.json', undefined],
    ['no targets', { name: 'ui' }],
    ['no storybook target', { name: 'ui', targets: { build: {} } }],
    ['a storybook target that is not an object', { name: 'ui', targets: { storybook: 'x' } }],
  ])('gives nothing for %s without the Storybook plugin', (_, json) => {
    expect(nxStartOf(inputOf({ projectJson: json }))).toBeUndefined()
  })

  it('takes a storybook target without options', () => {
    expect(nxStartOf(inputOf({ projectJson: { targets: { storybook: {} } } }))).toEqual({
      kind: 'nx',
      project: 'ui',
      target: 'storybook',
      port: undefined,
      dir: '.',
    })
  })

  it("infers the plugin's target for a project's .storybook", () => {
    const inferred = { kind: 'nx', project: 'ui', target: 'sb', port: undefined, dir: 'libs/ui' }

    expect(nxStartOf(inputOf({ projectJson: { name: 'ui' }, inferredTarget: 'sb' }))).toEqual(inferred)
    expect(nxStartOf(inputOf({ hasManifest: true, packageName: 'ui', inferredTarget: 'sb' }))).toEqual(inferred)
  })

  it('infers no target for a folder that is no project, or another config folder', () => {
    expect(nxStartOf(inputOf({ inferredTarget: 'storybook' }))).toBeUndefined()
    expect(
      nxStartOf(inputOf({ hasManifest: true, inferredTarget: 'storybook', configDir: 'libs/ui/docs/.storybook' })),
    ).toBeUndefined()
  })

  it('takes the storybook target over the inferred one', () => {
    expect(nxStartOf(inputOf({ projectJson: projectJson({ port: 4400 }), inferredTarget: 'sb' }))).toMatchObject({
      target: 'storybook',
      port: 4400,
      dir: '.',
    })
  })
})

describe('nxStartOf for a run-commands target', () => {
  /**
   * A `project.json` named `ui` whose only target, `name`, is `target`.
   */
  function targetJson(name: string, target: Record<string, unknown>): Record<string, unknown> {
    return { name: 'ui', targets: { [name]: target } }
  }

  /**
   * The `storybook:serve:dev` target as `nx.json`'s `targetDefaults` defines it, running `storybook dev` in the project
   * folder.
   */
  const targetDefaults = {
    'storybook:serve:dev': {
      executor: 'nx:run-commands',
      options: { cwd: '{projectRoot}', command: 'storybook dev', 'config-dir': '.storybook' },
    },
  }

  it('takes a target that targetDefaults defines, with the port its own options set, run in its cwd', () => {
    const json = targetJson('storybook:serve:dev', { options: { port: 6006 } })

    expect(nxStartOf(inputOf({ projectJson: json, targetDefaults }))).toEqual({
      kind: 'nx',
      project: 'ui',
      target: 'storybook:serve:dev',
      port: 6006,
      dir: 'libs/ui',
    })
  })

  it.each<[string, Record<string, unknown>, Partial<StorybookStart>]>([
    [
      'a command, in the workspace root',
      { command: 'storybook dev -c libs/ui/.storybook' },
      { port: undefined, dir: '.' },
    ],
    [
      'options.command, with the port its args fill in',
      {
        executor: 'nx:run-commands',
        options: { command: 'npx storybook dev -p {args.port}', cwd: 'libs/ui', port: 4400 },
      },
      { port: 4400, dir: 'libs/ui' },
    ],
    [
      'options.commands',
      {
        executor: '@nx/workspace:run-commands',
        options: { cwd: '{workspaceRoot}/libs/ui', commands: ['tsc -w', { command: 'storybook dev -p 6007' }] },
      },
      { port: 6007, dir: 'libs/ui' },
    ],
  ])('runs %s', (_, target, start) => {
    expect(nxStartOf(inputOf({ projectJson: targetJson('sb', target) }))).toMatchObject({ target: 'sb', ...start })
  })

  it.each<[string, Record<string, unknown>]>([
    ['runs storybook build', { command: 'storybook build', options: { cwd: '{projectRoot}' } }],
    ['runs storybook dev on another config folder', { command: 'storybook dev -c docs', options: { cwd: 'libs/ui' } }],
    ['runs storybook dev in another folder', { command: 'storybook dev' }],
    ['runs no storybook', { command: 'vite', options: { cwd: '{projectRoot}' } }],
    ['has another executor', { executor: '@nx/vite:dev-server', options: { command: 'storybook dev' } }],
  ])('takes no target that %s', (_, target) => {
    expect(nxStartOf(inputOf({ projectJson: targetJson('sb', target) }))).toBeUndefined()
  })

  it("doesn't pass the port option on when forwardAllArgs is off", () => {
    const options = { command: 'storybook dev', cwd: '{projectRoot}', port: 6006, forwardAllArgs: false }

    expect(
      nxStartOf(inputOf({ projectJson: targetJson('sb', { executor: 'nx:run-commands', options }) })),
    ).toMatchObject({ port: undefined })
  })

  it('takes no targetDefaults of another executor, or for a target project.json lacks', () => {
    const json = targetJson('storybook:serve:dev', { executor: '@nx/vite:dev-server' })

    expect(nxStartOf(inputOf({ projectJson: json, targetDefaults }))).toBeUndefined()
    expect(nxStartOf(inputOf({ projectJson: { name: 'ui' }, targetDefaults }))).toBeUndefined()
  })

  it('takes the storybook target over another that starts the same Storybook', () => {
    const json = {
      targets: {
        dev: { command: 'storybook dev -p 6007', options: { cwd: '{projectRoot}' } },
        storybook: { command: 'storybook dev -p 6008', options: { cwd: '{projectRoot}' } },
      },
    }

    expect(nxStartOf(inputOf({ projectJson: json }))).toMatchObject({ target: 'storybook', port: 6008 })
  })
})

describe('nxProjectNameOf', () => {
  it("gives project.json's name, or undefined when it names none", () => {
    expect(nxProjectNameOf({ name: 'ui' })).toBe('ui')
    expect(nxProjectNameOf({ name: '' })).toBeUndefined()
    expect(nxProjectNameOf({})).toBeUndefined()
    expect(nxProjectNameOf(undefined)).toBeUndefined()
  })
})

describe('nxStorybookPluginTargetOf', () => {
  it.each([
    ['the plugin by name', { plugins: ['@nx/storybook/plugin'] }, 'storybook'],
    ['the plugin with no options', { plugins: [{ plugin: '@nx/storybook/plugin' }] }, 'storybook'],
    [
      'the plugin with a target name',
      { plugins: [{ plugin: '@nx/storybook/plugin', options: { serveStorybookTargetName: 'sb' } }] },
      'sb',
    ],
    ['other plugins', { plugins: ['@nx/vite/plugin', { plugin: '@nx/jest/plugin' }] }, undefined],
    ['no plugins', {}, undefined],
    ['no nx.json', undefined, undefined],
  ])('reads %s', (_, nxJson, target) => {
    expect(nxStorybookPluginTargetOf(nxJson)).toBe(target)
  })
})

describe('runDirOf', () => {
  const packageDir = '/r/apps/ui'

  it('runs a Storybook a project.json target starts in the workspace root, where its executor runs', () => {
    const start = { kind: 'nx', project: 'ui', target: 'storybook', port: 4400, dir: '.' } as const

    expect(runDirOf({ packageDir, start }, '/r')).toBe('/r')
  })

  it('runs a Storybook a run-commands target starts in its cwd', () => {
    const start = { kind: 'nx', project: 'ui', target: 'sb', port: undefined, dir: 'apps/ui/docs' } as const

    expect(runDirOf({ packageDir, start }, '/r')).toBe('/r/apps/ui/docs')
  })

  it.each<[string, StorybookStart | undefined]>([
    ['an inferred Nx target', { kind: 'nx', project: 'ui', target: 'storybook', port: undefined, dir: 'apps/ui' }],
    [
      'a script',
      {
        kind: 'script',
        call: { script: 'storybook', subcommand: 'dev', port: 6006, configDir: undefined },
        packageDir,
        packageName: 'ui',
      },
    ],
    ['no start', undefined],
  ])('runs a Storybook with %s in its package folder', (_, start) => {
    expect(runDirOf({ packageDir, start }, '/r')).toBe(packageDir)
  })
})

describe('portOfStart', () => {
  it('gives the port of a script call or an Nx target', () => {
    const call = { script: 'sb', subcommand: 'dev' as const, configDir: undefined, port: 6007 }

    expect(portOfStart({ kind: 'script', call, packageDir: '/project', packageName: undefined })).toBe(6007)
    expect(portOfStart({ kind: 'nx', project: 'ui', target: 'storybook', port: 4400, dir: '.' })).toBe(4400)
    expect(portOfStart(undefined)).toBeUndefined()
  })
})

describe('startWorkspaceOf', () => {
  it.each<[PackageManager, PackageManagerLists, string[]]>([
    ['pnpm', { pnpm: ['a'], workspaces: ['b'] }, ['a']],
    ['pnpm', { pnpm: undefined, workspaces: ['b'] }, []],
    ['npm', { pnpm: ['a'], workspaces: ['b'] }, ['b']],
    ['yarn', { pnpm: undefined, workspaces: ['b'] }, ['b']],
    ['bun', { pnpm: undefined, workspaces: ['b'] }, ['b']],
    ['npm', { pnpm: ['a'], workspaces: undefined }, []],
    ['yarn', { pnpm: undefined, workspaces: undefined }, []],
  ])('gives the packages %s reads from the lists %j', (packageManager, packageManagerLists, listed) => {
    const project = { root: '/p', yarnBerry: false, workspace: { packageManagerLists } }

    expect(startWorkspaceOf(project, packageManager)).toEqual({
      root: '/p',
      listedPackageDirs: listed,
      yarnBerry: false,
    })
  })
})

describe('startCommandOf', () => {
  /**
   * Builds the start of a Storybook whose `sb` script is in the package in `packageDir`, named `packageName`.
   */
  function startIn(packageDir: string, packageName: string | undefined): StorybookStart {
    const call = { script: 'sb', subcommand: 'dev' as const, configDir: undefined, port: 6006 }

    return { kind: 'script', call, packageDir, packageName }
  }

  /**
   * The workspace at `/p`, whose packages `packages/ui` and `libs/ui` the package manager's own list names when
   * `listed`.
   */
  function workspaceOf(listed: boolean): StartWorkspace {
    return { root: '/p', listedPackageDirs: listed ? ['packages/ui', 'libs/ui'] : [], yarnBerry: false }
  }

  it.each<[StorybookStart, string]>([
    [startIn('/p', 'app'), 'npm run sb'],
    [{ kind: 'nx', project: 'ui', target: 'storybook', port: undefined, dir: '.' }, 'npx nx run ui:storybook'],
    [{ kind: 'nx', project: 'ui', target: 'sb', port: undefined, dir: 'libs/ui' }, 'npx nx run ui:sb'],
  ])('words %j under npm', (start, command) => {
    expect(startCommandOf(start, 'npm', workspaceOf(true))).toBe(command)
  })

  it.each<[boolean, string]>([
    [false, 'npx --no-install nx run ui:storybook'],
    [true, 'yarn exec nx run ui:storybook'],
  ])('runs an Nx target through the nx binary under Yarn, Yarn 2 or later: %s', (yarnBerry, command) => {
    const start: StorybookStart = { kind: 'nx', project: 'ui', target: 'storybook', port: undefined, dir: '.' }

    expect(startCommandOf(start, 'yarn', { ...workspaceOf(true), yarnBerry })).toBe(command)
  })

  it.each<[PackageManager, boolean, string]>([
    ['pnpm', true, 'pnpm run sb'],
    ['npm', true, 'npm run sb'],
    ['yarn', true, 'yarn run sb'],
    ['bun', true, 'bun run sb'],
    ['pnpm', false, 'pnpm run sb'],
  ])('runs a root script as is under %s, listed: %s', (packageManager, listed, command) => {
    expect(startCommandOf(startIn('/p', 'app'), packageManager, workspaceOf(listed))).toBe(command)
  })

  it.each<[PackageManager, string]>([
    ['pnpm', 'pnpm --filter @acme/ui run sb'],
    ['npm', 'npm run sb --workspace packages/ui'],
    ['yarn', 'yarn workspace @acme/ui run sb'],
    ['bun', 'bun run --filter @acme/ui sb'],
  ])("runs a named package's script through %s's workspace support", (packageManager, command) => {
    expect(startCommandOf(startIn('/p/packages/ui', '@acme/ui'), packageManager, workspaceOf(true))).toBe(command)
  })

  it.each<[PackageManager, string]>([
    ['pnpm', 'pnpm --filter ./packages/ui run sb'],
    ['npm', 'npm run sb --workspace packages/ui'],
    ['yarn', 'cd packages/ui && yarn run sb'],
    ['bun', 'bun run --filter ./packages/ui sb'],
  ])('picks a package with no name by its folder under %s, or goes into it under Yarn', (packageManager, command) => {
    expect(startCommandOf(startIn('/p/packages/ui', undefined), packageManager, workspaceOf(true))).toBe(command)
  })

  it.each<PackageManager>(['pnpm', 'npm', 'yarn', 'bun'])(
    "goes into the package's folder under %s when its own list names another package only",
    (packageManager) => {
      const workspace = { root: '/p', listedPackageDirs: ['packages/ui'], yarnBerry: false }

      expect(startCommandOf(startIn('/p/libs/ui', '@acme/ui'), packageManager, workspace)).toBe(
        `cd libs/ui && ${packageManager} run sb`,
      )
    },
  )

  it.each<PackageManager>(['pnpm', 'npm', 'yarn', 'bun'])(
    "goes into the package's folder under %s when its own list doesn't name the packages",
    (packageManager) => {
      expect(startCommandOf(startIn('/p/libs/ui', '@acme/ui'), packageManager, workspaceOf(false))).toBe(
        `cd libs/ui && ${packageManager} run sb`,
      )
    },
  )
})

describe('storybookDevCommandOf', () => {
  const workspace = { root: '/p', yarnBerry: false }

  it('runs storybook dev from the root for a Storybook of the root package', () => {
    expect(storybookDevCommandOf({ configDir: '.storybook', packageDir: '/p' }, 6006, 'pnpm', workspace)).toBe(
      'pnpm exec storybook dev -p 6006',
    )
    expect(storybookDevCommandOf({ configDir: 'docs/.storybook', packageDir: '/p' }, 7007, 'pnpm', workspace)).toBe(
      'pnpm exec storybook dev -p 7007 -c docs/.storybook',
    )
  })

  it("runs, under Yarn 2 or later, a storybook binary the package doesn't list by its path from the package", () => {
    const storybook = {
      configDir: 'packages/ui/.storybook',
      packageDir: '/p/packages/ui',
      undeclaredStorybookBin: '/p/node_modules/.bin/storybook',
    }

    expect(storybookDevCommandOf(storybook, 6006, 'yarn', { root: '/p', yarnBerry: true })).toBe(
      'cd packages/ui && ../../node_modules/.bin/storybook dev -p 6006',
    )
    expect(storybookDevCommandOf(storybook, 6006, 'pnpm', workspace)).toBe(
      'cd packages/ui && pnpm exec storybook dev -p 6006',
    )
  })

  it("runs storybook dev in a workspace package's folder, where its storybook binary is", () => {
    expect(
      storybookDevCommandOf({ configDir: 'storybook/.storybook', packageDir: '/p/storybook' }, 6006, 'pnpm', workspace),
    ).toBe('cd storybook && pnpm exec storybook dev -p 6006')
  })

  it("passes a config folder that isn't .storybook relative to the package's folder", () => {
    expect(
      storybookDevCommandOf(
        { configDir: 'packages/ui/config', packageDir: '/p/packages/ui' },
        '6006',
        'npm',
        workspace,
      ),
    ).toBe('cd packages/ui && npx storybook dev -p 6006 -c config')
  })
})
