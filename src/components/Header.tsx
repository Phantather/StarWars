import { useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { NAV_ITEMS } from '../config/resources'
import { Logo } from './Logo'

function navLinkClass({ isActive }: { isActive: boolean }): string {
  const base =
    'label relative block rounded-md px-3 py-2 transition-colors hover:text-bright md:px-3 md:py-2'
  return isActive
    ? `${base} text-glow-saber bg-saber/10 text-saber after:absolute after:inset-x-3 after:-bottom-px after:h-px after:bg-saber md:after:block`
    : `${base} text-dim`
}

export function Header() {
  const menuId = useId()
  const { pathname } = useLocation()

  /*
   * The menu records which route it was opened on, so navigating anywhere
   * collapses it on the next render — no effect needed to reset it.
   */
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === pathname

  return (
    <header className="sticky top-0 z-30 border-b border-edge/70 bg-void/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-bright transition-colors hover:text-saber"
        >
          <Logo className="size-7 text-saber transition-transform duration-500 group-hover:rotate-90" />
          <span className="wordmark text-base sm:text-lg">Star Wars</span>
          <span className="label hidden border-l border-edge pl-2.5 text-holo sm:block">Archive</span>
        </Link>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Toggle navigation"
          onClick={() => setOpenedOn(open ? null : pathname)}
          className="ml-auto cursor-pointer rounded-md border border-edge p-2 text-dim transition-colors hover:text-bright md:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="size-5"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>

        <nav
          id={menuId}
          aria-label="Collections"
          className={`w-full md:ml-auto md:w-auto ${open ? 'block' : 'hidden md:block'}`}
        >
          <ul className="flex flex-col gap-1 pb-2 md:flex-row md:items-center md:gap-2 md:pb-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={navLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
