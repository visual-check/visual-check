import { expect, it } from 'vitest'
import { foundationTokens } from './design-tokens'
import { typeStyles } from './type-styles'

it('lists one type-* utility for each --text-* token, in the same order', () => {
  expect(typeStyles).toEqual(foundationTokens.typeStyles().map((token) => token.name.replace('--text-', 'type-')))
})
