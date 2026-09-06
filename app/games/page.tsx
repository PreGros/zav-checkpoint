'use client'

import { useState, useTransition } from 'react'
import { searchPublicGamesAction, openGameDetailAction } from './actions'
import type { BggSearchResult } from '@/lib/bgg'

export default function GamesPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<BggSearchResult[]>([])
  const [loadingId, setLoadingId] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const found = await searchPublicGamesAction(query)
      setResults(found)
    })
  }

  const handleOpen = (bggId: number) => {
    setLoadingId(bggId)
    startTransition(async () => {
      await openGameDetailAction(bggId)
    })
  }

  return (
    <div>
      <h1>Prozkoumat hry</h1>
      <form onSubmit={handleSearch}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Název hry..."
        />
        <button type="submit" disabled={isPending}>Hledat</button>
      </form>

      {isPending && !loadingId && <p>Hledám...</p>}

      <ul>
        {results.map((game) => (
          <li key={game.bggId}>
            <button onClick={() => handleOpen(game.bggId)} disabled={isPending}>
              {game.name} {game.yearPublished ? `(${game.yearPublished})` : ''}
              {loadingId === game.bggId && ' ⏳ otevírám...'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}