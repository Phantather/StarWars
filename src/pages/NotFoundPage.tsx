import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Lost in hyperspace')

  return (
    <div className="panel bracketed mx-auto max-w-lg px-6 py-14 text-center">
      <p className="label">Error 404</p>
      <h1 className="display mt-3 text-3xl text-bright">These aren't the pages you're looking for</h1>
      <div className="rule mx-auto my-6 w-32" />
      <p className="text-sm leading-relaxed text-dim">
        The route you requested is not part of this archive.
      </p>
      <Link
        to="/"
        className="label hover:glow-saber mt-7 inline-block rounded-md border border-saber/50 bg-saber/10 px-5 py-2.5 text-saber transition-colors hover:bg-saber/20"
      >
        Return to base
      </Link>
    </div>
  )
}
