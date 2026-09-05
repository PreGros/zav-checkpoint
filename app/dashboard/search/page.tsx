'use client'

import { useState, useTransition } from 'react'
import { searchBggAction, addGameAction } from './actions'
import type { BggSearchResult } from '@/lib/bgg'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<BggSearchResult[]>([])
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set())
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

      {isPending && <p>Načítám...</p>}

      <ul>
        {results.map((game) => (
          <li key={game.bggId}>
            {game.name} {game.yearPublished ? `(${game.yearPublished})` : ''}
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