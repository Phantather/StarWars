import type { StatField } from '../config/resources'
import { displayName, parseResourceUrl } from '../lib/swapi'
import type { SwapiRecord } from '../types/swapi'
import { RecordArtwork } from './RecordArtwork'

interface DetailCardProps<T extends SwapiRecord> {
  record: T
  stats: ReadonlyArray<StatField<T>>
  /** Photo URL; `undefined` while the lookup is in flight. */
  imageUrl: string | null | undefined
}

/**
 * The record dossier: portrait, identity block, and a grid of readouts.
 *
 * Which stats appear — and how each is formatted — comes from the resource
 * descriptor, so this component never needs to know what it is rendering.
 * Stats are stacked label-over-value rather than set in a right-aligned row,
 * which keeps long comma lists (a species' eye colours, say) readable.
 */
export function DetailCard<T extends SwapiRecord>({
  record,
  stats,
  imageUrl,
}: DetailCardProps<T>) {
  const title = displayName(record)
  const parsed = parseResourceUrl(record.url)

  return (
    <article className="panel bracketed overflow-hidden">
      {/* Blurred copy of the portrait, bleeding behind the whole card. */}
      {imageUrl ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={imageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-110 object-cover opacity-20 blur-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-void via-void/85 to-void/60" />
        </div>
      ) : null}

      <div className="relative grid md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
        {/*
          Square on mobile; on wider screens the grid row sets the height and
          the artwork fills it absolutely, so it never leaves a gap under a
          portrait that is shorter than the stats column.
        */}
        <div className="relative aspect-square overflow-hidden border-b border-edge/60 md:aspect-auto md:border-b-0 md:border-r">
          {/*
            Blurred fill behind a fully-contained portrait: the whole subject
            stays visible (cropping a full-body shot to a tall frame decapitates
            it) and the letterbox gaps read as depth rather than empty bars.
          */}
          {imageUrl ? (
            <img
              src={imageUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full scale-125 object-cover opacity-45 blur-2xl"
            />
          ) : null}
          <RecordArtwork
            recordUrl={record.url}
            name={title}
            imageUrl={imageUrl}
            fit="contain"
            className="absolute inset-0 h-full w-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/85 via-void/5 to-transparent"
          />
          {/* Slow scanning sweep across the portrait. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 animate-[var(--animate-sweep)] bg-gradient-to-b from-transparent via-holo/25 to-transparent"
          />
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {parsed ? (
              <>
                <span className="label text-holo">{parsed.kind}</span>
                <span aria-hidden="true" className="text-edge">
                  /
                </span>
                <span className="label">id {parsed.id.padStart(3, '0')}</span>
              </>
            ) : null}
          </div>

          <h2 className="display text-glow-saber mt-2.5 text-2xl text-bright sm:text-4xl">
            {title}
          </h2>

          <div className="rule my-5" />

          <dl className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.field} className="readout">
                <dt className="label">{stat.label}</dt>
                <dd className="mt-1 font-mono text-sm leading-snug text-bright">
                  {stat.format(record[stat.field])}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </article>
  )
}
