import { displayName } from '../lib/swapi'
import type { SwapiRecord } from '../types/swapi'
import type { AsyncStatus } from '../types/async'
import { RecordCard } from './RecordCard'

interface RelatedRailProps {
  heading: string
  records: SwapiRecord[]
  status: AsyncStatus
  images: Map<string, string | null>
}

/**
 * Horizontal scroll-snap rail of cross-referenced records. Replaces
 * react-slick: no extra dependency, it is keyboard- and touch-scrollable, and
 * it does not autoplay content away from someone mid-read.
 */
export function RelatedRail({ heading, records, status, images }: RelatedRailProps) {
  if (status === 'idle') return null

  return (
    <section aria-labelledby="related-heading" className="mt-10">
      <div className="mb-4 flex items-center gap-4">
        <h3 id="related-heading" className="display text-sm text-bright">
          {heading}
        </h3>
        <div className="rule flex-1" />
        {status === 'ready' ? (
          <span className="label rounded border border-edge px-2 py-0.5 text-saber">
            {records.length}
          </span>
        ) : null}
      </div>

      {status === 'loading' ? (
        <div className="rail" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="panel h-[22rem] w-44 animate-pulse opacity-50 sm:w-56" />
          ))}
        </div>
      ) : null}

      {status === 'error' ? (
        <p className="text-sm text-dim">Related records could not be loaded.</p>
      ) : null}

      {status === 'ready' ? (
        records.length === 0 ? (
          <p className="text-sm text-dim">No linked records.</p>
        ) : (
          <ul className="rail list-none">
            {records.map((record) => (
              <li key={record.url} className="w-44 sm:w-56">
                <RecordCard
                  url={record.url}
                  name={displayName(record)}
                  imageUrl={images.get(displayName(record))}
                />
              </li>
            ))}
          </ul>
        )
      ) : null}
    </section>
  )
}
