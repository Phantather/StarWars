import type { IndexEntry } from '../hooks/useResourceIndex'
import { RecordCard } from './RecordCard'

interface RecordGridProps {
  entries: IndexEntry[]
  images: Map<string, string | null>
  /** Id of the record currently open, so its tile can be highlighted. */
  activeId?: string | null
  emptyMessage: string
}

/**
 * The collection gallery: every record of a resource, browsable by sight.
 * Replaces the old dropdown, which hid 82 characters behind one line of text.
 */
export function RecordGrid({ entries, images, activeId = null, emptyMessage }: RecordGridProps) {
  if (entries.length === 0) {
    return (
      <p className="panel px-6 py-12 text-center text-sm text-dim">{emptyMessage}</p>
    )
  }

  return (
    <ul className="grid list-none grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {entries.map((entry) => (
        <li key={entry.id}>
          <RecordCard
            url={entry.url}
            name={entry.name}
            imageUrl={images.get(entry.name)}
            active={entry.id === activeId}
          />
        </li>
      ))}
    </ul>
  )
}
