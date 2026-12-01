import { describe, expect, it } from 'vitest'
import {
  argos,
  checkedOn,
  chromatic,
  countText,
  dayText,
  listText,
  loki,
  lostPixel,
  monthText,
  percy,
  plansText,
  yearText,
} from './compared-facts'

describe('plansText', () => {
  it('gives the free allowance in the unit the tool bills, then the cheapest paid plan and what it includes', () => {
    expect(plansText(chromatic.plans)).toBe('5,000 billed snapshots a month free, then $179 a month for 35,000')
  })

  it('says when the price is billed yearly', () => {
    expect(plansText(percy.plans)).toBe('5,000 screenshots a month free, then $199 a month for 10,000, billed yearly')
  })

  it('says who the free plan is for, and when the price is where it starts', () => {
    expect(plansText(argos.plans)).toBe(
      '5,000 screenshots a month free for one person, then from $100 a month for 35,000',
    )
  })
})

describe('the dates', () => {
  it('writes a day, its month and its year in British English, whatever the time zone', () => {
    expect(dayText(checkedOn)).toBe('30 November 2026')
    expect(monthText(loki.lastReleaseOn)).toBe('August 2024')
    expect(monthText(lostPixel.sunsetOn)).toBe('April 2026')
    expect(yearText(lostPixel.lastReleaseOn)).toBe('2024')
  })
})

describe('countText and listText', () => {
  it('groups thousands with a comma', () => {
    expect(countText(35_000)).toBe('35,000')
    expect(countText(179)).toBe('179')
  })

  it('joins names with commas and a last "and", or a last "or"', () => {
    expect(listText(['Chrome', 'Firefox', 'Edge', 'Safari'])).toBe('Chrome, Firefox, Edge and Safari')
    expect(listText(['9.1', '10', '11'], 'or')).toBe('9.1, 10 or 11')
    expect(listText(['Chrome'])).toBe('Chrome')
  })
})
