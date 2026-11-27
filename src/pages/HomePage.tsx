import { Link } from 'react-router-dom'
import { PEOPLE, PLANETS, SPECIES } from '../config/resources'
import { usePageTitle } from '../hooks/usePageTitle'
import { Logo } from '../components/Logo'

const COLLECTIONS = [
  { descriptor: PLANETS, count: '60 worlds', accent: 'text-holo' },
  { descriptor: PEOPLE, count: '82 files', accent: 'text-saber' },
  { descriptor: SPECIES, count: '37 species', accent: 'text-plasma' },
] as const

export function HomePage() {
  usePageTitle()

  return (
    <div className="flex flex-col gap-12">
      <section className="panel bracketed overflow-hidden px-6 py-16 text-center sm:px-10 sm:py-24">
        {/* Concentric horizon rings behind the wordmark. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-holo/10" />
          <div className="absolute left-1/2 top-1/2 size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-holo/15" />
          <div className="absolute left-1/2 top-1/2 size-[15rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-saber/20" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-holo/20 to-transparent" />
        </div>

        <div className="relative">
          <Logo className="mx-auto size-10 text-saber" />

          <h1 className="mx-auto mt-6 max-w-3xl">
            <span className="wordmark text-glow-saber block text-5xl text-bright sm:text-7xl">
              Star Wars
            </span>
            <span className="display mt-4 block text-sm tracking-[0.5em] text-saber sm:text-base">
              Archive
            </span>
          </h1>

          <div className="rule mx-auto my-8 w-48" />

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-dim sm:text-base">
            A browsable index of the planets, characters and species of the galaxy — pulled live
            from SWAPI, cross-referenced by film and homeworld.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {COLLECTIONS.map(({ descriptor }) => (
              <Link key={descriptor.slug} to={`/${descriptor.slug}`} className="btn-saber">
                {descriptor.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center gap-4">
          <h2 className="display text-sm text-bright">Collections</h2>
          <div className="rule flex-1" />
        </div>

        <ul className="grid list-none gap-5 sm:grid-cols-3">
          {COLLECTIONS.map(({ descriptor, count, accent }) => (
            <li key={descriptor.slug}>
              <Link
                to={`/${descriptor.slug}`}
                className="panel group hover:glow-holo flex h-full flex-col gap-3 p-6 transition-all duration-200 hover:-translate-y-1"
              >
                <span className={`label ${accent}`}>{count}</span>
                <span className="display text-xl text-bright transition-colors group-hover:text-saber">
                  {descriptor.title}
                </span>
                <span className="text-sm leading-relaxed text-dim">{descriptor.tagline}</span>
                <span className="label mt-auto pt-4 text-saber/70 transition-transform duration-200 group-hover:translate-x-1">
                  Browse →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
