import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { ResourceDescriptor } from '../config/resources'
import { linkUrls } from '../config/resources'
import { useRecordImages } from '../hooks/useRecordImages'
import { useRelatedRecords } from '../hooks/useRelatedRecords'
import { useResourceDetail } from '../hooks/useResourceDetail'
import { useResourceIndex } from '../hooks/useResourceIndex'
import { usePageTitle } from '../hooks/usePageTitle'
import { displayName, resourceUrl } from '../lib/swapi'
import type { SwapiRecord } from '../types/swapi'
import { DetailCard } from './DetailCard'
import { ErrorState } from './ErrorState'
import { Preloader } from './Preloader'
import { RecordGrid } from './RecordGrid'
import { RelatedRail } from './RelatedRail'
import { SearchBar } from './SearchBar'

interface ResourceBrowserProps<T extends SwapiRecord> {
  descriptor: ResourceDescriptor<T>
}

/**
 * The single page component behind /planets, /people and /species. Everything
 * resource-specific is read from the descriptor, which is what lets the three
 * routes share one implementation instead of three near-identical copies.
 *
 * It renders in two modes, both driven by the URL so every view can be linked,
 * bookmarked and reached with the back button:
 *   /planets    — the searchable gallery of the whole collection
 *   /planets/3  — one record's dossier plus its cross-references
 */
export function ResourceBrowser<T extends SwapiRecord>({ descriptor }: ResourceBrowserProps<T>) {
  const params = useParams<{ id?: string }>()
  const selectedId = params.id ?? null

  const [query, setQuery] = useState('')

  const index = useResourceIndex(descriptor.path)
  const detail = useResourceDetail<T>(selectedId ? resourceUrl(descriptor.path, selectedId) : null)

  const relatedUrls = useMemo(() => {
    if (!descriptor.related || !detail.data) return undefined
    return linkUrls(detail.data[descriptor.related.field])
  }, [descriptor.related, detail.data])

  const related = useRelatedRecords(relatedUrls)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return index.entries
    return index.entries.filter((entry) => entry.name.toLowerCase().includes(needle))
  }, [index.entries, query])

  /*
   * Artwork for whatever is on screen, resolved in one batched request: the
   * visible gallery tiles, or the open record plus every card in its rail.
   */
  const artworkNames = useMemo(() => {
    if (selectedId) {
      const names = detail.data ? [displayName(detail.data)] : []
      return names.concat(related.records.map(displayName))
    }
    return filtered.map((entry) => entry.name)
  }, [selectedId, detail.data, related.records, filtered])

  const images = useRecordImages(artworkNames)

  usePageTitle(detail.data ? `${displayName(detail.data)} · ${descriptor.title}` : descriptor.title)

  const lowerTitle = descriptor.title.toLowerCase()

  return (
    <div className="flex flex-col gap-7">
      <header className="relative">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-saber" />
          <p className="label text-saber">{descriptor.tagline}</p>
        </div>
        <h1 className="display mt-3 text-4xl text-bright sm:text-6xl">{descriptor.title}</h1>
      </header>

      {index.status === 'loading' ? <Preloader label={`Loading ${lowerTitle}`} /> : null}

      {index.status === 'error' ? (
        <ErrorState
          title="Archive unavailable"
          message={`The ${lowerTitle} index could not be loaded. The API may be offline.`}
          onRetry={index.reload}
        />
      ) : null}

      {index.status === 'ready' && !selectedId ? (
        <>
          <SearchBar
            query={query}
            onQueryChange={setQuery}
            resourceTitle={descriptor.title}
            shown={filtered.length}
            total={index.entries.length}
          />
          <RecordGrid
            entries={filtered}
            images={images}
            emptyMessage={`No ${lowerTitle} match “${query.trim()}”.`}
          />
        </>
      ) : null}

      {index.status === 'ready' && selectedId ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/${descriptor.slug}`}
              className="label rounded-md border border-edge px-3 py-2 text-dim transition-colors hover:border-saber/40 hover:text-saber"
            >
              ← All {lowerTitle}
            </Link>
            <span className="label text-dim/60">{index.entries.length} records</span>
          </div>

          {detail.status === 'loading' ? <Preloader label="Retrieving record" /> : null}

          {detail.status === 'error' ? (
            <ErrorState
              title="Record unavailable"
              message={`No ${lowerTitle} record could be retrieved for id ${selectedId}.`}
              onRetry={detail.reload}
            />
          ) : null}

          {detail.status === 'ready' && detail.data ? (
            <div>
              <DetailCard
                record={detail.data}
                stats={descriptor.stats}
                imageUrl={images.get(displayName(detail.data))}
              />
              {descriptor.related ? (
                <RelatedRail
                  heading={descriptor.related.heading}
                  records={related.records}
                  status={related.status}
                  images={images}
                />
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
