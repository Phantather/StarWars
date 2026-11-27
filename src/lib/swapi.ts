import axios, { isAxiosError } from 'axios'
import type { Paginated, SwapiRecord } from '../types/swapi'

const DEFAULT_BASE_URL = 'https://swapi.dev/api'

/** Base URL of the API, overridable with VITE_SWAPI_BASE_URL (see .env.example). */
export const SWAPI_BASE_URL = (
  import.meta.env.VITE_SWAPI_BASE_URL || DEFAULT_BASE_URL
).replace(/\/+$/, '')

/* Artwork is generated locally; see RecordSigil for why there is no image
 * host here any more. */

/** Safety valve for the pagination walk in `fetchAll`. */
const MAX_PAGES = 50

const http = axios.create({ timeout: 15_000 })

/**
 * Some SWAPI deployments hand back `http://` links in nested fields, which a
 * page served over HTTPS refuses to load as mixed content.
 */
export function toHttps(url: string): string {
  return url.replace(/^http:\/\//i, 'https://')
}

/**
 * Pulls the resource kind and numeric id out of a canonical SWAPI url, e.g.
 * `https://swapi.dev/api/people/4/` -> `{ kind: 'people', id: '4' }`.
 *
 * Reading the id from the url is what keeps ids correct: SWAPI's `people`
 * collection skips id 17, so a list index is *not* an id.
 */
export function parseResourceUrl(url: string): { kind: string; id: string } | null {
  const segments = url.split(/[?#]/)[0].split('/').filter(Boolean)
  const id = segments.pop()
  const kind = segments.pop()

  if (!id || !kind || !/^\d+$/.test(id)) return null

  return { kind, id }
}

/** Label for a record: `name` for most resources, `title` for films. */
export function displayName(record: SwapiRecord): string {
  return record.name ?? record.title ?? 'Unknown record'
}

export function resourceUrl(path: string, id: string): string {
  return `${SWAPI_BASE_URL}/${path}/${id}/`
}

/** True for the abort that every hook triggers on cleanup — never a real error. */
export function isAbortError(error: unknown): boolean {
  if (isAxiosError(error)) {
    return error.code === 'ERR_CANCELED'
  }
  return error instanceof DOMException && error.name === 'AbortError'
}

export async function fetchByUrl<T>(url: string, signal?: AbortSignal): Promise<T> {
  const { data } = await http.get<T>(toHttps(url), { signal })
  return data
}

/**
 * Walks SWAPI's `next` cursor to the end and returns every record of a
 * collection. Replaces the chained-effect pagination the old pages used.
 */
export async function fetchAll<T>(path: string, signal?: AbortSignal): Promise<T[]> {
  const records: T[] = []
  let next: string | null = `${SWAPI_BASE_URL}/${path}/`

  for (let page = 0; next && page < MAX_PAGES; page += 1) {
    const data: Paginated<T> = await fetchByUrl<Paginated<T>>(next, signal)
    records.push(...data.results)
    next = data.next ? toHttps(data.next) : null
  }

  return records
}
