import { Link } from 'react-router-dom'
import { parseResourceUrl } from '../lib/swapi'
import { RecordArtwork } from './RecordArtwork'

/** Resource kinds this app has a route for; others render as plain cards. */
const BROWSABLE_KINDS = new Set(['planets', 'people', 'species'])

const CARD_CLASS = 'panel group relative overflow-hidden'

interface RecordCardProps {
  /** Canonical SWAPI url of the record. */
  url: string
  name: string
  imageUrl: string | null | undefined
  /** Highlights the record currently open in the dossier. */
  active?: boolean
}

/**
 * One poster-shaped record tile. Shared by the collection grid and the related
 * rail so both read as the same object, and linked automatically whenever the
 * record belongs to a collection this app can open.
 */
export function RecordCard({ url, name, imageUrl, active = false }: RecordCardProps) {
  const parsed = parseResourceUrl(url)
  const linked = Boolean(parsed && BROWSABLE_KINDS.has(parsed.kind))

  const body = (
    <>
      <div className="relative aspect-3/4 overflow-hidden">
        <RecordArtwork
          recordUrl={url}
          name={name}
          imageUrl={imageUrl}
          className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-panel via-panel/20 to-transparent"
        />
        {parsed ? (
          <span className="label absolute left-3 top-3 rounded border border-edge/80 bg-void/70 px-1.5 py-0.5 text-[0.625rem] text-holo backdrop-blur-sm">
            {parsed.id.padStart(3, '0')}
          </span>
        ) : null}
      </div>

      <div className="relative px-3.5 pb-4 pt-2.5">
        {/* Two lines, not an ellipsis: film and character names run long. */}
        <p
          className={`display line-clamp-2 min-h-[2.1rem] text-xs leading-[1.4] tracking-[0.05em] transition-colors sm:text-[0.8125rem] ${
            active ? 'text-saber' : 'text-bright group-hover:text-saber'
          }`}
          title={name}
        >
          {name}
        </p>
      </div>
    </>
  )

  if (parsed && linked) {
    return (
      <Link
        to={`/${parsed.kind}/${parsed.id}`}
        aria-current={active ? 'page' : undefined}
        className={`${CARD_CLASS} hover:glow-saber block transition-transform duration-200 hover:-translate-y-1 ${
          active ? 'glow-saber' : ''
        }`}
      >
        {body}
      </Link>
    )
  }

  return <div className={CARD_CLASS}>{body}</div>
}
