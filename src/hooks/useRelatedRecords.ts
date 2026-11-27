import { useEffect, useState } from 'react'
import { fetchByUrl, isAbortError } from '../lib/swapi'
import type { SwapiRecord } from '../types/swapi'
import type { AsyncStatus } from '../types/async'

interface Settled {
  /** The joined url list this result belongs to. */
  key: string
  records: SwapiRecord[]
  status: Extract<AsyncStatus, 'ready' | 'error'>
}

const NO_RECORDS: SwapiRecord[] = []

/**
 * Resolves an array of SWAPI link urls into records.
 *
 * `Promise.all` keeps the API's ordering; the old implementation pushed each
 * response into state as it landed, so the carousel order was down to network
 * timing. The urls are joined into a string key, which both avoids refetching
 * for a freshly-built array of identical contents and tags the result so
 * `loading` can be derived rather than set from inside the effect.
 */
export function useRelatedRecords(urls: readonly string[] | undefined) {
  const key = (urls ?? []).join('|')
  const [settled, setSettled] = useState<Settled | null>(null)

  const current = settled && settled.key === key ? settled : null

  useEffect(() => {
    if (!key) return

    const controller = new AbortController()

    Promise.all(key.split('|').map((url) => fetchByUrl<SwapiRecord>(url, controller.signal)))
      .then((records) => setSettled({ key, status: 'ready', records }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return
        console.error('Failed to load related records', error)
        setSettled({ key, status: 'error', records: NO_RECORDS })
      })

    return () => controller.abort()
  }, [key])

  const status: AsyncStatus = !key ? 'idle' : current ? current.status : 'loading'

  return { records: current ? current.records : NO_RECORDS, status }
}
