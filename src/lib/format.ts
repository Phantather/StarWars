/** Placeholder shown wherever SWAPI has no usable value. */
export const EM_DASH = '—'

/** SWAPI encodes "no data" inconsistently; treat all of these as empty. */
const EMPTY_VALUES = new Set(['', 'unknown', 'n/a', 'none', 'null', 'indefinite'])

const numberFormat = new Intl.NumberFormat('en-US')

export function isEmptyValue(value: unknown): boolean {
  return typeof value !== 'string' || EMPTY_VALUES.has(value.trim().toLowerCase())
}

/** Trims, title-cases nothing, and falls back to an em dash. */
export function formatText(value: unknown): string {
  if (isEmptyValue(value)) return EM_DASH
  return (value as string).trim()
}

/**
 * Formats a numeric SWAPI string with thousands separators and an optional
 * unit. Values SWAPI writes as ranges or prose (`"1 standard"`) are passed
 * through untouched rather than mangled.
 */
export function formatNumber(value: unknown, unit?: string): string {
  if (isEmptyValue(value)) return EM_DASH

  const raw = (value as string).trim().replace(/,/g, '')
  const parsed = Number(raw)

  if (!Number.isFinite(parsed)) return (value as string).trim()

  return unit ? `${numberFormat.format(parsed)} ${unit}` : numberFormat.format(parsed)
}

/** Comma-separated SWAPI lists ("blue, green") rendered with tidy spacing. */
export function formatList(value: unknown): string {
  if (isEmptyValue(value)) return EM_DASH

  return (value as string)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ')
}

export function formatDate(value: unknown): string {
  if (isEmptyValue(value)) return EM_DASH

  const date = new Date(value as string)
  if (Number.isNaN(date.getTime())) return formatText(value)

  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
