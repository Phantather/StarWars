/** Shapes returned by https://swapi.dev/api. Every scalar arrives as a string. */

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

/**
 * The common denominator of every SWAPI record: a canonical `url` plus a
 * human-readable label, which is `name` everywhere except films (`title`).
 */
export interface SwapiRecord {
  url: string
  name?: string
  title?: string
}

export interface Planet extends SwapiRecord {
  name: string
  rotation_period: string
  orbital_period: string
  diameter: string
  climate: string
  gravity: string
  terrain: string
  surface_water: string
  population: string
  residents: string[]
  films: string[]
}

export interface Person extends SwapiRecord {
  name: string
  height: string
  mass: string
  hair_color: string
  skin_color: string
  eye_color: string
  birth_year: string
  gender: string
  homeworld: string
  films: string[]
  species: string[]
  vehicles: string[]
  starships: string[]
}

export interface Species extends SwapiRecord {
  name: string
  classification: string
  designation: string
  average_height: string
  skin_colors: string
  hair_colors: string
  eye_colors: string
  average_lifespan: string
  homeworld: string | null
  language: string
  people: string[]
  films: string[]
}

export interface Film extends SwapiRecord {
  title: string
  episode_id: number
  opening_crawl: string
  director: string
  producer: string
  release_date: string
  characters: string[]
  planets: string[]
  species: string[]
}
