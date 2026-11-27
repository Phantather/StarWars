import { useCallback, useEffect, useState } from 'react'
import { displayName, fetchAll, isAbortError, parseResourceUrl, toHttps } from '../lib/swapi'
import type { SwapiRecord } from '../types/swapi'
import type { AsyncStatus } from '../types/async'

export interface IndexEntry {
  /** Real SWAPI id, read from the record's url rather than its list position. */
  id: string
  name: string
  url: string
}

interface Settled {
  /** Identifies the request this result belongs to. */
  key: string
  entries: IndexEntry[]
  status: Extract<AsyncStatus, 'ready' | 'error'>
}

const NO_ENTRIES: IndexEntry[] = []

/**
 * Loads every record of a collection (all pages) and reduces it to the
 * id/name/url triples the picker needs.
 *
 * Only settled results are stored, each tagged with the request that produced
 * it; "loading" is derived by comparing that tag with the current request. So
 * there is no synchronous setState in the effect, no cascading render, and no
 * window in which stale entries are shown as if they were fresh.
 */
export function useResourceIndex(path: string) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled | null>(null)

  const key = `${attempt}:${path}`
  const current = settled && settled.key === key ? settled : null

  const reload = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    const controller = new AbortController()

    fetchAll<SwapiRecord>(path, controller.signal)
      .then((records) => {
        setSettled({
          key,
          status: 'ready',
          entries: records
            .map((record) => ({
              id: parseResourceUrl(record.url)?.id ?? '',
              name: displayName(record),
              url: toHttps(record.url),
            }))
            .filter((entry) => entry.id !== ''),
        })
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return
        console.error(`Failed to load the ${path} index`, error)
        setSettled({ key, status: 'error', entries: NO_ENTRIES })
      })

    return () => controller.abort()
  }, [path, key])

  const status: AsyncStatus = current ? current.status : 'loading'

  return { entries: current ? current.entries : NO_ENTRIES, status, reload }
}
