import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { RecordGrid } from './RecordGrid'
import type { IndexEntry } from '../hooks/useResourceIndex'

const ENTRIES: IndexEntry[] = [
  { id: '1', name: 'Luke Skywalker', url: 'https://swapi.dev/api/people/1/' },
  // The 17th character carries id 18 — SWAPI skips 17 entirely.
  { id: '18', name: 'Wedge Antilles', url: 'https://swapi.dev/api/people/18/' },
]

function renderGrid(entries: IndexEntry[], activeId: string | null = null) {
  return render(
    <MemoryRouter>
      <RecordGrid
        entries={entries}
        images={new Map()}
        activeId={activeId}
        emptyMessage="Nothing matched."
      />
    </MemoryRouter>,
  )
}

describe('RecordGrid', () => {
  it('links each tile to the record id from its url, not its position', () => {
    renderGrid(ENTRIES)

    expect(screen.getByRole('link', { name: /Wedge Antilles/ })).toHaveAttribute(
      'href',
      '/people/18',
    )
    expect(screen.getByRole('link', { name: /Luke Skywalker/ })).toHaveAttribute(
      'href',
      '/people/1',
    )
  })

  it('marks the open record as the current page', () => {
    renderGrid(ENTRIES, '18')

    expect(screen.getByRole('link', { name: /Wedge Antilles/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: /Luke Skywalker/ })).not.toHaveAttribute('aria-current')
  })

  it('shows the empty message when nothing matches the filter', () => {
    renderGrid([])

    expect(screen.getByText('Nothing matched.')).toBeInTheDocument()
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })
})
