import { useEffect, useState } from 'react'
import { fetchRecordImages } from '../lib/images'
import { isAbortError } from '../lib/swapi'

const NO_IMAGES = new Map<string, string | null>()

/**
 * Looks up artwork for a set of record names in a single batched request.
 *
 * Follows the same settled-result-plus-key shape as the SWAPI hooks: nothing
 * is written to state synchronously, and a result is only read back when it
 * belongs to the names currently being asked about.
 */
export function useRecordImages(names: readonly string[]) {
  const key = names.filter(Boolean).join('|')
  const [settled, setSettled] = useState<{ key: string; images: Map<string, string | null> } | null>(
    null,
  )

  const current = settled && settled.key === key ? settled : null

  useEffect(() => {
    if (!key) return

    const controller = new AbortController()

    fetchRecordImages(key.split('|'), controller.signal)
      .then((images) => setSettled({ key, images }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return
        // A missing picture is cosmetic — fall back to the generated schematic.
        console.warn('Could not load record artwork', error)
        setSettled({ key, images: NO_IMAGES })
      })

    return () => controller.abort()
  }, [key])

  return current ? current.images : NO_IMAGES
}
