interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  title = 'Transmission lost',
  message = 'The archive could not be reached. Check your connection and try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert" className="panel bracketed mx-auto max-w-lg px-6 py-10 text-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mx-auto size-10 text-alert"
      >
        <path d="M10.3 3.9 1.8 18.4A1.8 1.8 0 0 0 3.4 21h17.2a1.8 1.8 0 0 0 1.6-2.6L13.7 3.9a1.8 1.8 0 0 0-3.4 0Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>

      <h2 className="display mt-5 text-xl text-bright">{title}</h2>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-dim">{message}</p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="label mt-6 cursor-pointer rounded-md border border-saber/50 bg-saber/10 px-5 py-2.5 text-saber transition-colors hover:bg-saber/20"
        >
          Retry
        </button>
      ) : null}
    </div>
  )
}
