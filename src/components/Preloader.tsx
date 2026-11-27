interface PreloaderProps {
  label?: string
}

/**
 * Targeting-reticle spinner, built from borders so it inherits the theme
 * colours (the old SVG had `#fff` baked in).
 */
export function Preloader({ label = 'Scanning archive' }: PreloaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-5 py-20"
    >
      <div className="relative size-20">
        <span className="absolute inset-0 rounded-full border border-edge" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-saber [animation-duration:1.4s]" />
        <span className="absolute inset-[0.625rem] animate-spin rounded-full border-2 border-transparent border-b-holo [animation-direction:reverse] [animation-duration:2.2s]" />
        <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-saber" />
      </div>
      <p className="label animate-pulse">{label}</p>
    </div>
  )
}
