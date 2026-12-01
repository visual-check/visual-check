import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PackageManagerTabs } from './package-manager-tabs'

const markup = renderToStaticMarkup(<PackageManagerTabs />)

describe('PackageManagerTabs, as the server renders it', () => {
  it('is a radio group named "Package manager", hidden in place until the page hydrates', () => {
    expect(markup).toMatch(/^<div role="radiogroup" aria-label="Package manager" class="[^"]*\binvisible\b/)
  })

  it('has a radio per package manager, in one group, with npm chosen', () => {
    const radios = [...markup.matchAll(/<input ([^>]*)\/>/g)].map(([, attributes = '']) => ({
      type: /type="(\w+)"/.exec(attributes)?.[1],
      name: /name="([^"]+)"/.exec(attributes)?.[1],
      value: /value="(\w+)"/.exec(attributes)?.[1],
      checked: attributes.includes('checked=""'),
    }))

    expect(radios.map(({ value, checked }) => `${value}${checked ? '*' : ''}`)).toEqual(['npm*', 'pnpm', 'yarn', 'bun'])
    expect(radios.every(({ type }) => type === 'radio')).toBe(true)
    expect(new Set(radios.map(({ name }) => name)).size).toBe(1)
  })

  it('labels each radio with its package manager', () => {
    const labels = [...markup.matchAll(/<label[^>]*>(.*?)<\/label>/g)].map(([, inner = '']) =>
      inner.replace(/<[^>]*>/g, ''),
    )

    expect(labels).toEqual(['npm', 'pnpm', 'yarn', 'bun'])
  })
})
