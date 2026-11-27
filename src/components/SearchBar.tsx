import { useId } from 'react'

interface SearchBarProps {
  query: string
  onQueryChange: (query: string) => void
  resourceTitle: string
  shown: number
  total: number
}

/** Filter box for the collection gallery, with a live result count. */
export function SearchBar({
  query,
  onQueryChange,
  resourceTitle,
  shown,
  total,
}: SearchBarProps) {
  const inputId = useId()

  return (
    <div className="panel bracketed flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <div className="flex-1">
        <label htmlFor={inputId} className="sr-only">
          Search {resourceTitle.toLowerCase()}
        </label>
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m16.5 16.5 4 4" />
          </svg>
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={`Search ${resourceTitle.toLowerCase()}…`}
            className="field pl-9"
          />
        </div>
      </div>

      <p className="label shrink-0" aria-live="polite">
        <span className="rounded border border-edge px-2 py-1 text-holo">
          {shown}/{total}
        </span>{' '}
        <span className="ml-1">records</span>
      </p>
    </div>
  )
}
