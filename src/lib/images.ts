import axios from 'axios'

/*
 * Real photography for records.
 *
 * SWAPI serves no images, and the host the app used to hotlink
 * (starwars-visualguide.com) has been sold and now redirects every asset to an
 * unrelated site. Wookieepedia's MediaWiki API is queried by record name
 * instead: it covers characters, planets and species alike, sends
 * `access-control-allow-origin: *`, resolves redirects (e.g. "Yavin IV" ->
 * "Yavin 4"), and accepts up to 50 titles per request — so one call covers a
 * detail record plus its whole related rail.
 *
 * Anything without a match falls back to the generated schematic.
 */

const ENDPOINT = 'https://starwars.fandom.com/api.php'

/** The API caps a batch at 50 titles; stay comfortably under it. */
const MAX_TITLES_PER_REQUEST = 40

const THUMBNAIL_WIDTH = 400

/** Per-session memo so revisiting a record costs no extra request. */
const cache = new Map<string, string | null>()

interface FandomResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>
    redirects?: Array<{ from: string; to: string }>
    pages?: Record<string, { title?: string; thumbnail?: { source?: string } }>
  }
}

const http = axios.create({ timeout: 15_000 })

function buildUrl(titles: string[]): string {
  const params = new URLSearchParams({
    action: 'query',
    prop: 'pageimages',
    format: 'json',
    redirects: '1',
    pithumbsize: String(THUMBNAIL_WIDTH),
    titles: titles.join('|'),
  })

  // `origin` is appended raw: MediaWiki matches it literally for CORS.
  return `${ENDPOINT}?${params.toString()}&origin=*`
}

/**
 * Resolves record names to image URLs. Returns an entry for every requested
 * name — `null` where the wiki has no picture — so callers can tell "no image"
 * from "not fetched yet".
 */
export async function fetchRecordImages(
  titles: readonly string[],
  signal?: AbortSignal,
): Promise<Map<string, string | null>> {
  const resolved = new Map<string, string | null>()
  const pending: string[] = []

  for (const title of titles) {
    if (!title) continue
    if (cache.has(title)) {
      resolved.set(title, cache.get(title) ?? null)
    } else if (!pending.includes(title)) {
      pending.push(title)
    }
  }

  for (let offset = 0; offset < pending.length; offset += MAX_TITLES_PER_REQUEST) {
    const batch = pending.slice(offset, offset + MAX_TITLES_PER_REQUEST)
    const { data } = await http.get<FandomResponse>(buildUrl(batch), { signal })

    // MediaWiki answers under the *final* title, so replay both rewrite steps.
    const normalized = new Map((data.query?.normalized ?? []).map((n) => [n.from, n.to]))
    const redirects = new Map((data.query?.redirects ?? []).map((r) => [r.from, r.to]))

    const thumbnails = new Map<string, string | null>()
    for (const page of Object.values(data.query?.pages ?? {})) {
      if (page.title) thumbnails.set(page.title, page.thumbnail?.source ?? null)
    }

    for (const title of batch) {
      const afterNormalize = normalized.get(title) ?? title
      const finalTitle = redirects.get(afterNormalize) ?? afterNormalize
      const url = thumbnails.get(finalTitle) ?? null

      cache.set(title, url)
      resolved.set(title, url)
    }
  }

  return resolved
}
