import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { builderEntriesIn, readBuilderFiles } from './angular-builder.js'

/**
 * The workspace root the parsing tests use. Never read from disk.
 */
const workspace = '/workspace'

describe('builderEntriesIn', () => {
  /**
   * An `angular.json` whose Storybook targets take their styles from the build target `browserTarget` names.
   */
  const angularJson = {
    projects: {
      app: {
        architect: {
          build: {
            builder: '@angular/build:application',
            options: { styles: ['src/styles.css', { input: 'src/theme.scss', bundleName: 'theme' }] },
            configurations: { production: { scripts: ['src/analytics.js'] } },
          },
          storybook: {
            builder: '@storybook/angular:start-storybook',
            options: { configDir: '.storybook', browserTarget: 'app:build' },
          },
          'build-storybook': {
            builder: '@storybook/angular:build-storybook',
            options: { configDir: '.storybook', browserTarget: 'app:build', styles: ['src/storybook.css'] },
          },
        },
      },
    },
  }

  it("gives the Storybook targets' own styles and those of the build target they name, with its configurations", () => {
    expect(builderEntriesIn(angularJson, workspace, '/workspace/.storybook')?.sort()).toEqual([
      '/workspace/src/analytics.js',
      '/workspace/src/storybook.css',
      '/workspace/src/styles.css',
      '/workspace/src/theme.scss',
    ])
  })

  it('gives undefined for a config folder no Storybook target names', () => {
    expect(builderEntriesIn(angularJson, workspace, '/workspace/other/.storybook')).toBeUndefined()
  })

  it('reads an Nx project.json, whose targets use executors and whose paths are relative to the workspace root', () => {
    const projectJson = {
      name: 'ui-storybook',
      targets: {
        storybook: {
          executor: '@storybook/angular:start-storybook',
          options: {
            configDir: 'apps/ui-storybook/.storybook',
            browserTarget: 'ui-storybook:build-storybook',
            styles: ['apps/ui-storybook/.storybook/tailwind.css'],
          },
        },
      },
    }

    expect(builderEntriesIn(projectJson, workspace, '/workspace/apps/ui-storybook/.storybook')).toEqual([
      '/workspace/apps/ui-storybook/.storybook/tailwind.css',
    ])
  })

  it('takes .storybook for a Storybook target that names no config folder', () => {
    const document = { targets: { storybook: { builder: '@storybook/angular:start-storybook', options: {} } } }

    expect(builderEntriesIn(document, workspace, '/workspace/.storybook')).toEqual([])
  })

  it.each([
    ['a document that is not an object', 'text'],
    ['a project without targets', { projects: { app: {} } }],
    ['a target of another builder', { targets: { serve: { builder: '@angular/build:dev-server', options: {} } } }],
  ])('gives undefined for %s', (_name, document) => {
    expect(builderEntriesIn(document, workspace, '/workspace/.storybook')).toBeUndefined()
  })
})

describe('readBuilderFiles', () => {
  /**
   * The temporary root the tests write files in.
   */
  let root: string

  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), 'visual-check-angular-builder-')))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  /**
   * Writes each file, relative to the root, creating its folders.
   */
  function write(files: Record<string, unknown>): void {
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content))
    }
  }

  it('reads a project.json above the config folder, with paths relative to the folder that holds nx.json', async () => {
    write({
      'nx.json': {},
      'project.json': { name: 'root', targets: {} },
      'apps/ui/project.json': {
        name: 'ui',
        targets: {
          storybook: {
            executor: '@storybook/angular:start-storybook',
            options: { configDir: 'apps/ui/.storybook', styles: ['apps/ui/.storybook/tailwind.css'] },
          },
        },
      },
    })

    expect(await readBuilderFiles(root, join(root, 'apps/ui/.storybook'))).toEqual({
      workspaceFiles: ['apps/ui/project.json'],
      entries: ['apps/ui/.storybook/tailwind.css'],
    })
  })

  it('reads an angular.json, with paths relative to its folder', async () => {
    write({
      'web/angular.json': {
        projects: {
          web: {
            architect: {
              storybook: {
                builder: '@storybook/angular:start-storybook',
                options: { configDir: '.storybook', styles: ['src/styles.css'] },
              },
            },
          },
        },
      },
    })

    expect(await readBuilderFiles(root, join(root, 'web/.storybook'))).toEqual({
      workspaceFiles: ['web/angular.json'],
      entries: ['web/src/styles.css'],
    })
  })

  it('gives undefined when no workspace file names the config folder, or one is not JSON', async () => {
    write({ 'angular.json': '{ not json', 'package.json': { name: 'x' } })

    expect(await readBuilderFiles(root, join(root, '.storybook'))).toBeUndefined()
  })
})
