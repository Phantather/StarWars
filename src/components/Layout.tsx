import { Outlet } from 'react-router-dom'
import { Header } from './Header'

export function Layout() {
  return (
    /* Column layout so the footer sits at the bottom even on short pages. */
    <div className="relative flex min-h-screen flex-col">
      {/* Background plates: stars, nebula wash, then scanlines on top. */}
      <div aria-hidden="true" className="starfield fixed inset-0 -z-30" />
      <div aria-hidden="true" className="skyglow fixed inset-0 -z-20" />
      <div aria-hidden="true" className="scanlines fixed inset-0 -z-10" />

      <a
        href="#main"
        className="label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-saber/60 focus:bg-void focus:px-4 focus:py-2 focus:text-saber"
      >
        Skip to content
      </a>

      <Header />

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        <Outlet />
      </main>

      <footer className="relative border-t border-edge/60 bg-void/40 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-1.5 px-4 py-7 text-center sm:px-6">
          <p className="label">
            Data from{' '}
            <a
              href="https://swapi.dev"
              target="_blank"
              rel="noreferrer noopener"
              className="text-holo underline decoration-holo/40 underline-offset-4 transition-colors hover:text-bright"
            >
              SWAPI
            </a>{' '}
            · Artwork from{' '}
            <a
              href="https://starwars.fandom.com"
              target="_blank"
              rel="noreferrer noopener"
              className="text-holo underline decoration-holo/40 underline-offset-4 transition-colors hover:text-bright"
            >
              Wookieepedia
            </a>
          </p>
          <p className="text-xs text-dim/70">
            A fan-made project. Not affiliated with Lucasfilm or Disney.
          </p>
        </div>
      </footer>
    </div>
  )
}
