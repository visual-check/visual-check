import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  configFileNameOf,
  isJavaScriptOf,
  isJavaScriptStorybook,
  modesFileIn,
  modesFileNameOf,
} from './file-language.js'
import { makeProject, removeProjects } from './project.fixture.js'

afterEach(removeProjects)

describe('isJavaScriptOf', () => {
  it.each(['main.js', 'main.mjs', 'main.cjs'])('counts a Storybook whose main file is %s as JavaScript', (name) => {
    expect(isJavaScriptOf({ mainFile: `/project/.storybook/${name}`, hasTsconfig: false })).toBe(true)
  })

  it.each(['main.ts', 'main.mts', 'main.cts'])('counts a Storybook whose main file is %s as TypeScript', (name) => {
    expect(isJavaScriptOf({ mainFile: `/project/.storybook/${name}`, hasTsconfig: false })).toBe(false)
  })

  it('counts a JavaScript main file as TypeScript when a tsconfig.json is near', () => {
    expect(isJavaScriptOf({ mainFile: '/project/.storybook/main.js', hasTsconfig: true })).toBe(false)
  })

  it('counts a Storybook with no main file as TypeScript', () => {
    expect(isJavaScriptOf({ mainFile: undefined, hasTsconfig: false })).toBe(false)
  })
})

describe('modesFileNameOf', () => {
  it('names visual-check.js for a JavaScript Storybook and visual-check.ts for any other', () => {
    expect(modesFileNameOf(true, () => false)).toBe('visual-check.js')
    expect(modesFileNameOf(false, () => false)).toBe('visual-check.ts')
  })

  it.each(['visual-check.ts', 'visual-check.mts', 'visual-check.js', 'visual-check.mjs'])(
    'keeps a %s already there, whatever the language',
    (present) => {
      expect(modesFileNameOf(true, (name) => name === present)).toBe(present)
      expect(modesFileNameOf(false, (name) => name === present)).toBe(present)
    },
  )

  it('keeps visual-check.ts when there are several', () => {
    expect(modesFileNameOf(true, () => true)).toBe('visual-check.ts')
  })
})

describe('configFileNameOf', () => {
  it('names visual-check.config.js when the root has no tsconfig.json and every Storybook is JavaScript', () => {
    expect(configFileNameOf({ rootHasTsconfig: false, storybooksJavaScript: [true, true] })).toBe(
      'visual-check.config.js',
    )
  })

  it('names visual-check.config.ts when one Storybook is TypeScript', () => {
    expect(configFileNameOf({ rootHasTsconfig: false, storybooksJavaScript: [true, false] })).toBe(
      'visual-check.config.ts',
    )
  })

  it('names visual-check.config.ts when there is no Storybook to tell', () => {
    expect(configFileNameOf({ rootHasTsconfig: false, storybooksJavaScript: [] })).toBe('visual-check.config.ts')
  })

  it('names visual-check.config.ts when the root has a tsconfig.json', () => {
    expect(configFileNameOf({ rootHasTsconfig: true, storybooksJavaScript: [true] })).toBe('visual-check.config.ts')
  })
})

describe('isJavaScriptStorybook', () => {
  it('reads the main file and each tsconfig.json from disk', () => {
    const root = makeProject({
      files: { '.storybook/main.js': '', 'ui/.storybook/main.js': '', 'ui/tsconfig.json': '{}' },
    })

    expect(isJavaScriptStorybook({ root, packageDir: root, configDir: join(root, '.storybook') })).toBe(true)
    expect(
      isJavaScriptStorybook({ root, packageDir: join(root, 'ui'), configDir: join(root, 'ui', '.storybook') }),
    ).toBe(false)
  })

  it.each(['tsconfig.json', '.storybook/tsconfig.json'])(
    'counts a JavaScript main file as TypeScript beside %s',
    (tsconfig) => {
      const root = makeProject({ files: { 'ui/.storybook/main.js': '', [`ui/${tsconfig}`]: '{}' } })
      const packageDir = join(root, 'ui')

      expect(isJavaScriptStorybook({ root, packageDir, configDir: join(packageDir, '.storybook') })).toBe(false)
    },
  )

  it('counts every Storybook as TypeScript when the root has a tsconfig.json', () => {
    const root = makeProject({ files: { 'ui/.storybook/main.js': '', 'tsconfig.json': '{}' } })
    const packageDir = join(root, 'ui')

    expect(isJavaScriptStorybook({ root, packageDir, configDir: join(packageDir, '.storybook') })).toBe(false)
  })
})

describe('modesFileIn', () => {
  it('keeps the modes file already in the config folder', () => {
    const root = makeProject({ files: { '.storybook/visual-check.ts': '' } })

    expect(modesFileIn(join(root, '.storybook'), true)).toBe(join(root, '.storybook', 'visual-check.ts'))
  })

  it('names the one for the language when there is none', () => {
    const root = makeProject({ files: { '.storybook/main.js': '' } })

    expect(modesFileIn(join(root, '.storybook'), true)).toBe(join(root, '.storybook', 'visual-check.js'))
  })
})
