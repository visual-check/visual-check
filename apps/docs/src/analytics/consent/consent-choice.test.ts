import { describe, expect, it } from 'vitest'
import { analyticsSwitchOn, choiceOnClose, isConsentStorageKey, showsConsentBar } from './consent-choice'

describe('showsConsentBar', () => {
  it('shows the bar while the visitor has not chosen', () => {
    expect(showsConsentBar('pending')).toBe(true)
  })

  it.each([['granted'], ['denied'], [null]] as const)('hides it for %j', (status) => {
    expect(showsConsentBar(status)).toBe(false)
  })
})

describe('analyticsSwitchOn', () => {
  it.each([
    ['granted', true],
    ['denied', false],
    ['pending', false],
  ] as const)('starts the switch for %j as %j', (status, on) => {
    expect(analyticsSwitchOn(status)).toBe(on)
  })
})

describe('choiceOnClose', () => {
  it.each([true, false])('accepts or declines all whatever the switch says (switch on: %j)', (analyticsOn) => {
    expect(choiceOnClose('accept', analyticsOn)).toBe('accept')
    expect(choiceOnClose('decline', analyticsOn)).toBe('decline')
  })

  it('saves the choice the switch shows', () => {
    expect(choiceOnClose('save', true)).toBe('accept')
    expect(choiceOnClose('save', false)).toBe('decline')
  })

  it.each([['cancel'], [''], ['anything else']])('changes nothing for %j', (returnValue) => {
    expect(choiceOnClose(returnValue, true)).toBeNull()
    expect(choiceOnClose(returnValue, false)).toBeNull()
  })
})

describe('isConsentStorageKey', () => {
  it.each([['__ph_opt_in_out_phc_test'], [null]])('re-reads the choice for %j', (key) => {
    expect(isConsentStorageKey(key)).toBe(true)
  })

  it.each([['ph_phc_test_posthog'], ['theme'], ['vc-package-manager']])('ignores %j', (key) => {
    expect(isConsentStorageKey(key)).toBe(false)
  })
})
