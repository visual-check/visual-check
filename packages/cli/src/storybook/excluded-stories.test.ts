import { describe, expect, it } from 'vitest'
import { excludeStories } from './excluded-stories.js'
import type { Story } from './read-stories.js'

const storyIn = (importPath: string, id: string): Story => ({ id, title: id, name: id, importPath })

const button = storyIn('./src/button.stories.tsx', 'button--primary')
const buttonGroup = storyIn('./src/button-group.stories.tsx', 'button-group--default')
const workflow = storyIn('./src/workflow/edit.stories.tsx', 'workflow--edit')
const hidden = storyIn('./src/.hidden/card.stories.tsx', 'card--default')

describe('excludeStories', () => {
  it('keeps every story when no glob is given', () => {
    expect(excludeStories([button, workflow], [])).toEqual({ kept: [button, workflow], excluded: [], unmatched: [] })
  })

  it('excludes the stories of a file a glob names exactly, with or without ./', () => {
    expect(excludeStories([button, buttonGroup], ['src/button.stories.tsx'])).toEqual({
      kept: [buttonGroup],
      excluded: [button],
      unmatched: [],
    })
    expect(excludeStories([button, buttonGroup], ['./src/button.stories.tsx']).excluded).toEqual([button])
  })

  it('matches a glob against whole paths, so a name that starts with an excluded one stays', () => {
    expect(excludeStories([button, buttonGroup], ['src/button*.stories.tsx']).excluded).toEqual([button, buttonGroup])
    expect(excludeStories([button, buttonGroup], ['src/button.*']).excluded).toEqual([button])
  })

  it('matches folders with **', () => {
    expect(excludeStories([button, workflow], ['src/workflow/**'])).toEqual({
      kept: [button],
      excluded: [workflow],
      unmatched: [],
    })
  })

  it('lets * and ** skip names that start with a dot', () => {
    expect(excludeStories([hidden], ['src/**/*.stories.tsx']).excluded).toEqual([])
    expect(excludeStories([hidden], ['src/.hidden/**']).excluded).toEqual([hidden])
  })

  it('gives each glob that matches no stories file, as written', () => {
    expect(excludeStories([button], ['./src/gone.stories.tsx', 'src/button.stories.tsx', 'lib/**'])).toEqual({
      kept: [],
      excluded: [button],
      unmatched: ['./src/gone.stories.tsx', 'lib/**'],
    })
  })
})
