import { describe, expect, it } from 'vitest'
import { displayName, parseResourceUrl, toHttps } from './swapi'

describe('parseResourceUrl', () => {
  it('reads the kind and id from a canonical url', () => {
    expect(parseResourceUrl('https://swapi.dev/api/planets/3/')).toEqual({
      kind: 'planets',
      id: '3',
    })
  })

  it('accepts urls without a trailing slash and with a query string', () => {
    expect(parseResourceUrl('https://swapi.dev/api/people/4')).toEqual({ kind: 'people', id: '4' })
    expect(parseResourceUrl('https://swapi.dev/api/people/4/?format=json')).toEqual({
      kind: 'people',
      id: '4',
    })
  })

  it('preserves ids that a list index would get wrong', () => {
    // SWAPI's people collection has no id 17, so the 17th record is id 18.
    expect(parseResourceUrl('https://swapi.dev/api/people/18/')?.id).toBe('18')
  })

  it('returns null when there is no numeric id', () => {
    expect(parseResourceUrl('https://swapi.dev/api/planets/')).toBeNull()
    expect(parseResourceUrl('not a url')).toBeNull()
  })
})

describe('toHttps', () => {
  it('upgrades http urls', () => {
    expect(toHttps('http://swapi.dev/api/films/1/')).toBe('https://swapi.dev/api/films/1/')
  })

  it('leaves https urls untouched', () => {
    expect(toHttps('https://swapi.dev/api/films/1/')).toBe('https://swapi.dev/api/films/1/')
  })
})

describe('displayName', () => {
  it('prefers name, falls back to title for films', () => {
    expect(displayName({ url: 'u', name: 'Tatooine' })).toBe('Tatooine')
    expect(displayName({ url: 'u', title: 'A New Hope' })).toBe('A New Hope')
    expect(displayName({ url: 'u' })).toBe('Unknown record')
  })
})
