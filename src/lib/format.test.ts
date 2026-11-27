import { describe, expect, it } from 'vitest'
import { EM_DASH, formatList, formatNumber, formatText } from './format'

describe('formatText', () => {
  it('replaces every flavour of SWAPI "no data" with an em dash', () => {
    for (const value of ['unknown', 'n/a', 'none', '', '  Unknown  ']) {
      expect(formatText(value)).toBe(EM_DASH)
    }
  })

  it('passes real values through trimmed', () => {
    expect(formatText('  1 standard ')).toBe('1 standard')
  })
})

describe('formatNumber', () => {
  it('groups thousands and appends a unit', () => {
    expect(formatNumber('200000')).toBe('200,000')
    expect(formatNumber('10465', 'km')).toBe('10,465 km')
  })

  it('tolerates values that already contain separators', () => {
    expect(formatNumber('1,000,000')).toBe('1,000,000')
  })

  it('leaves non-numeric prose alone rather than mangling it', () => {
    expect(formatNumber('1 standard')).toBe('1 standard')
  })

  it('uses the em dash for missing values', () => {
    expect(formatNumber('unknown', 'kg')).toBe(EM_DASH)
  })
})

describe('formatList', () => {
  it('normalises spacing in comma separated lists', () => {
    expect(formatList('blue,  green ,yellow')).toBe('blue, green, yellow')
  })

  it('uses the em dash for missing values', () => {
    expect(formatList('n/a')).toBe(EM_DASH)
  })
})
