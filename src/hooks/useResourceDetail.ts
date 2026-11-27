import { useCallback, useEffect, useState } from 'react'
import { fetchByUrl, isAbortError } from '../lib/swapi'
import type { AsyncStatus } from '../types/async'

interface Settled<T> {
  /** Identifies the request this result belongs to. */
  key: string
  data: T | null
  status: Extract<AsyncStatus, 'ready' | 'error'>
}

/**
 * Fetches a single record. Passing `null` parks the hook in `idle` — that is
 * the "nothing selected yet" state, which previously relied on an `undefined`
 * error flag to distinguish it from a real failure.
 *
 * Stores only settled results, tagged with the request that produced them, and
 * derives `loading` from the tag. Switching records therefore never shows the
 * previous record's data under a fresh url.
 */
export function useResourceDetail<T>(url: string | null) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  const key = url ? `${attempt}:${url}` : null
  const current = settled && settled.key === key ? settled : null

  const reload = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    if (!url || !key) return

    const controller = new AbortController()

    fetchByUrl<T>(url, controller.signal)
      .then((record) => setSettled({ key, status: 'ready', data: record }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return
        console.error(`Failed to load ${url}`, error)
        setSettled({ key, status: 'error', data: null })
      })

    return () => controller.abort()
  }, [url, key])

  const status: AsyncStatus = !url ? 'idle' : current ? current.status : 'loading'

  return { data: current ? current.data : null, status, reload }
}
