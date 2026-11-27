import { formatList, formatNumber, formatText } from '../lib/format'
import type { Person, Planet, Species, SwapiRecord } from '../types/swapi'

export interface StatField<T> {
  label: string
  field: Extract<keyof T, string>
  format: (value: unknown) => string
}

export interface RelatedSection<T> {
  heading: string
  /** Field holding an array of SWAPI link urls. */
  field: Extract<keyof T, string>
}

/**
 * Everything that differs between the three browsable collections. The page
 * component itself is shared (see `ResourceBrowser`), so adding a resource is
 * a matter of describing it here and mounting a route.
 */
export interface ResourceDescriptor<T extends SwapiRecord> {
  /** Route segment, e.g. `/planets/:id`. */
  slug: string
  /** SWAPI collection path. Matches `slug` today, but need not. */
  path: string
  title: string
  tagline: string
  stats: ReadonlyArray<StatField<T>>
  related: RelatedSection<T> | null
}

export const PLANETS: ResourceDescriptor<Planet> = {
  slug: 'planets',
  path: 'planets',
  title: 'Planets',
  tagline: 'Surveyed worlds of the galaxy',
  stats: [
    { label: 'Climate', field: 'climate', format: formatList },
    { label: 'Terrain', field: 'terrain', format: formatList },
    { label: 'Population', field: 'population', format: (value) => formatNumber(value) },
    { label: 'Diameter', field: 'diameter', format: (value) => formatNumber(value, 'km') },
    { label: 'Gravity', field: 'gravity', format: formatText },
    { label: 'Day length', field: 'rotation_period', format: (value) => formatNumber(value, 'h') },
    { label: 'Year length', field: 'orbital_period', format: (value) => formatNumber(value, 'days') },
    { label: 'Surface water', field: 'surface_water', format: (value) => formatNumber(value, '%') },
  ],
  related: { heading: 'Appears in', field: 'films' },
}

export const PEOPLE: ResourceDescriptor<Person> = {
  slug: 'people',
  path: 'people',
  title: 'Characters',
  tagline: 'Personnel files from across the saga',
  stats: [
    { label: 'Birth year', field: 'birth_year', format: formatText },
    { label: 'Gender', field: 'gender', format: formatText },
    { label: 'Height', field: 'height', format: (value) => formatNumber(value, 'cm') },
    { label: 'Mass', field: 'mass', format: (value) => formatNumber(value, 'kg') },
    { label: 'Hair', field: 'hair_color', format: formatList },
    { label: 'Skin', field: 'skin_color', format: formatList },
    { label: 'Eyes', field: 'eye_color', format: formatList },
  ],
  related: { heading: 'Appears in', field: 'films' },
}

export const SPECIES: ResourceDescriptor<Species> = {
  slug: 'species',
  path: 'species',
  title: 'Species',
  tagline: 'Sentient life of the known systems',
  stats: [
    { label: 'Classification', field: 'classification', format: formatText },
    { label: 'Designation', field: 'designation', format: formatText },
    { label: 'Language', field: 'language', format: formatText },
    { label: 'Avg. height', field: 'average_height', format: (value) => formatNumber(value, 'cm') },
    {
      label: 'Avg. lifespan',
      field: 'average_lifespan',
      format: (value) => formatNumber(value, 'years'),
    },
    { label: 'Skin', field: 'skin_colors', format: formatList },
    { label: 'Hair', field: 'hair_colors', format: formatList },
    { label: 'Eyes', field: 'eye_colors', format: formatList },
  ],
  related: { heading: 'Known members', field: 'people' },
}

/** Drives the header navigation. */
export const NAV_ITEMS = [
  { to: `/${PLANETS.slug}`, label: PLANETS.title },
  { to: `/${PEOPLE.slug}`, label: PEOPLE.title },
  { to: `/${SPECIES.slug}`, label: SPECIES.title },
] as const

/** Narrows an unknown detail field to the array of link urls it should be. */
export function linkUrls(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}
