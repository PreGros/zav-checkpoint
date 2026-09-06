'use client'

import { useState, useTransition } from 'react'
import { searchBggAction, addGameAction, openGameDetailAction } from './actions'
import type { BggSearchResult } from '@/lib/bgg'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<BggSearchResult[]>([])
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set())
  const [openingId, setOpeningId] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const found = await searchBggAction(query)
      setResults(found)
    })
  }

  const handleAdd = (bggId: number) => {
    startTransition(async () => {
      await addGameAction(bggId)
      setAddedIds((prev) => new Set(prev).add(bggId))
    })
  }

  const handleOpenDetail = (bggId: number) => {
    setOpeningId(bggId)
    startTransition(async () => {
      await openGameDetailAction(bggId)
    })
  }

  return (
    <div>
      <h1>Vyhledat hru</h1>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Název hry..."
        />
        <button type="submit" disabled={isPending}>
          Hledat
        </button>
      </form>

      {isPending && !openingId && <p>Načítám...</p>}

      <ul>
        {results.map((game) => (
          <li key={game.bggId}>
            <button
              onClick={() => handleOpenDetail(game.bggId)}
              disabled={isPending}
              style={{ background: 'none', border: 'none', padding: 0, textDecoration: 'underline', cursor: 'pointer' }}
            >
              {game.name} {game.yearPublished ? `(${game.yearPublished})` : ''}
              {openingId === game.bggId && ' ⏳'}
            </button>
            {addedIds.has(game.bggId) ? (
              <span> ✅ Přidáno</span>
            ) : (
              <button onClick={() => handleAdd(game.bggId)} disabled={isPending}>
                Přidat do kolekce
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}