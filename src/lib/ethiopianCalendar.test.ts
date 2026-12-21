import { describe, expect, it } from 'vitest'
import { ethiopianToJdn, gregorianToJdn, jdnToGregorian, toEthiopian, formatEthiopian } from './ethiopianCalendar'

describe('Ethiopian calendar', () => {
  it('converts known new year dates', () => {
    expect(toEthiopian(new Date(2026, 8, 11))).toEqual({ year: 2019, month: 1, day: 1 })
    expect(toEthiopian(new Date(2025, 8, 11))).toEqual({ year: 2018, month: 1, day: 1 })
    expect(toEthiopian(new Date(2027, 8, 12))).toEqual({ year: 2020, month: 1, day: 1 })
  })
  it('handles the 6 day Pagume before a September 12 new year', () => {
    expect(toEthiopian(new Date(2027, 8, 11))).toEqual({ year: 2019, month: 13, day: 6 })
  })
  it('converts mid year dates', () => {
    expect(toEthiopian(new Date(2026, 11, 21))).toEqual({ year: 2019, month: 4, day: 12 })
    expect(toEthiopian(new Date(2027, 0, 7))).toEqual({ year: 2019, month: 4, day: 29 })
  })
  it('round trips', () => {
    for (let jdn = 2460000; jdn < 2462000; jdn += 37) {
      const g = jdnToGregorian(jdn)
      expect(gregorianToJdn(g.year, g.month, g.day)).toBe(jdn)
      const e = toEthiopian(new Date(g.year, g.month - 1, g.day))
      expect(ethiopianToJdn(e)).toBe(jdn)
    }
  })
  it('formats in both languages', () => {
    expect(formatEthiopian(new Date(2026, 11, 21), 'en')).toBe('Tahsas 12, 2019 E.C.')
    expect(formatEthiopian(new Date(2026, 11, 21), 'am')).toBe('ታኅሣሥ 12, 2019 ዓ.ም.')
  })
})
