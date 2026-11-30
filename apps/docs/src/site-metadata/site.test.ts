import { expect, it } from 'vitest'
import { siteDescription } from './site'

it('keeps the description short enough for search results to show it whole', () => {
  expect(siteDescription.length).toBeLessThanOrEqual(155)
})
