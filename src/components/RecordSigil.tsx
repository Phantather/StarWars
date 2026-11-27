import { useId } from 'react'
import { parseResourceUrl } from '../lib/swapi'

/*
 * Artwork is generated rather than fetched.
 *
 * The app previously pulled photographs from starwars-visualguide.com; that
 * domain has been sold and now 301-redirects every asset path to an unrelated
 * site, so both the images and its own placeholder are permanently broken.
 * Drawing a deterministic schematic per record keeps every card populated with
 * no third-party dependency to rot. Same record, same picture, every time.
 */

/** FNV-1a — small, fast, and stable across runs. */
function hash(input: string): number {
  let value = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

/** mulberry32: a seeded PRNG so each record's details are reproducible. */
function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Curated hues keep every generated sigil on-palette. */
const HUES = [48, 190, 268, 158, 346, 212, 24, 96]

function hexagon(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2
    return `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`
  }).join(' ')
}

interface RecordSigilProps {
  /** Canonical SWAPI url; drives both the motif and the seed. */
  recordUrl: string
  className?: string
}

export function RecordSigil({ recordUrl, className }: RecordSigilProps) {
  const uid = useId().replace(/:/g, '')
  const parsed = parseResourceUrl(recordUrl)
  const kind = parsed?.kind ?? 'record'
  const id = parsed?.id ?? '0'

  const seed = hash(`${kind}/${id}`)
  const random = seededRandom(seed)
  const hue = HUES[seed % HUES.length]

  const accent = `hsl(${hue} 85% 62%)`
  const accentSoft = `hsl(${hue} 70% 46%)`

  const gradientId = `sigil-grad-${uid}`
  const clipId = `sigil-clip-${uid}`

  // Barcode strip along the bottom edge.
  let cursor = 8
  const bars: Array<{ x: number; width: number }> = []
  while (cursor < 92) {
    const width = 0.7 + random() * 2.2
    bars.push({ x: cursor, width })
    cursor += width + 0.6 + random() * 1.8
  }

  return (
    <svg
      viewBox="0 0 100 100"
      role="presentation"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <defs>
        <radialGradient id={gradientId} cx="35%" cy="28%" r="78%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
          <stop offset="55%" stopColor={accentSoft} stopOpacity="0.5" />
          <stop offset="100%" stopColor="#05070e" stopOpacity="0.95" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx="50" cy="47" r="25" />
        </clipPath>
      </defs>

      <rect width="100" height="100" fill="#070a12" />

      {/* Schematic grid */}
      <g stroke={accent} strokeWidth="0.25" opacity="0.14">
        {Array.from({ length: 9 }, (_, index) => (
          <line key={`v${index}`} x1={10 * (index + 1)} y1="0" x2={10 * (index + 1)} y2="100" />
        ))}
        {Array.from({ length: 9 }, (_, index) => (
          <line key={`h${index}`} x1="0" y1={10 * (index + 1)} x2="100" y2={10 * (index + 1)} />
        ))}
      </g>

      {kind === 'planets' ? (
        <g>
          <circle cx="50" cy="47" r="25" fill={`url(#${gradientId})`} />
          <g clipPath={`url(#${clipId})`} stroke={accent} strokeWidth="0.7" opacity="0.5">
            {Array.from({ length: 5 }, (_, index) => {
              const y = 28 + index * 9 + random() * 3
              return <ellipse key={index} cx="50" cy={y} rx="26" ry={1.4 + random() * 2.4} />
            })}
          </g>
          <ellipse
            cx="50"
            cy="47"
            rx="37"
            ry="9"
            fill="none"
            stroke={accent}
            strokeWidth="0.8"
            opacity="0.55"
            transform="rotate(-18 50 47)"
          />
          <circle cx="50" cy="47" r="25" fill="none" stroke={accent} strokeWidth="0.8" opacity="0.8" />
        </g>
      ) : null}

      {kind === 'people' ? (
        <g>
          <circle cx="50" cy="47" r="25" fill={`url(#${gradientId})`} opacity="0.55" />
          <circle
            cx="50"
            cy="47"
            r="27"
            fill="none"
            stroke={accent}
            strokeWidth="0.7"
            strokeDasharray="5 3.5"
            opacity="0.75"
          />
          {/* Dossier silhouette */}
          <g fill={accent} opacity="0.85">
            <circle cx="50" cy="40" r="8" />
            <path d="M34 66c0-9 7.2-14.5 16-14.5S66 57 66 66z" />
          </g>
          <g stroke={accent} strokeWidth="0.6" opacity="0.6">
            <line x1="50" y1="12" x2="50" y2="20" />
            <line x1="50" y1="74" x2="50" y2="82" />
            <line x1="12" y1="47" x2="20" y2="47" />
            <line x1="80" y1="47" x2="88" y2="47" />
          </g>
        </g>
      ) : null}

      {kind !== 'planets' && kind !== 'people' ? (
        <g>
          <circle cx="50" cy="47" r="25" fill={`url(#${gradientId})`} opacity="0.5" />
          <g fill="none" stroke={accent} strokeWidth="0.8" opacity="0.8">
            <polygon points={hexagon(50, 47, 13)} />
            {Array.from({ length: 6 }, (_, index) => {
              const angle = (Math.PI / 3) * index - Math.PI / 2
              return (
                <polygon
                  key={index}
                  points={hexagon(50 + 20 * Math.cos(angle), 47 + 20 * Math.sin(angle), 6.5)}
                  opacity={0.35 + random() * 0.5}
                />
              )
            })}
          </g>
        </g>
      ) : null}

      {/* Corner ticks */}
      <g stroke={accent} strokeWidth="0.9" opacity="0.7" fill="none">
        <path d="M6 14V6h8" />
        <path d="M94 14V6h-8" />
        <path d="M6 86v8h8" />
        <path d="M94 86v8h-8" />
      </g>

      {/* Record stamp + barcode */}
      <text
        x="8"
        y="12.5"
        fill={accent}
        opacity="0.8"
        fontSize="4"
        letterSpacing="0.7"
        fontFamily="ui-monospace, monospace"
      >
        {kind.toUpperCase()}
      </text>
      <text
        x="92"
        y="12.5"
        fill={accent}
        opacity="0.8"
        fontSize="4"
        textAnchor="end"
        letterSpacing="0.5"
        fontFamily="ui-monospace, monospace"
      >
        #{id.padStart(3, '0')}
      </text>

      <g fill={accent} opacity="0.45">
        {bars.map((bar) => (
          <rect key={bar.x} x={bar.x} y="88" width={bar.width} height="4" />
        ))}
      </g>
    </svg>
  )
}
