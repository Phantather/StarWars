import { useState } from 'react'
import { RecordSigil } from './RecordSigil'

interface RecordArtworkProps {
  /** Canonical SWAPI url — seeds the fallback schematic. */
  recordUrl: string
  name: string
  /** Photo URL, `null` when the wiki has none, `undefined` while loading. */
  imageUrl: string | null | undefined
  /**
   * `contain` shows the whole picture (used on the dossier, where cropping a
   * full-body portrait would cut the subject's head off); `cover` fills the
   * frame, anchored to the top so faces survive the crop.
   */
  fit?: 'cover' | 'contain'
  className?: string
}

/**
 * Shows the record's photograph when one exists, and the generated schematic
 * otherwise — while the lookup is in flight, on a miss, or if the image itself
 * fails to load. There is therefore never an empty or broken picture frame.
 */
export function RecordArtwork({
  recordUrl,
  name,
  imageUrl,
  fit = 'cover',
  className,
}: RecordArtworkProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null)

  if (!imageUrl || brokenUrl === imageUrl) {
    return <RecordSigil recordUrl={recordUrl} className={className} />
  }

  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover object-top'

  return (
    <img
      src={imageUrl}
      alt={name}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBrokenUrl(imageUrl)}
      className={`${className ?? ''} ${fitClass}`}
    />
  )
}
