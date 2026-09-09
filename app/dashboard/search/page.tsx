'use client'

import { useState, useTransition } from 'react'
import { searchBggAction, openGameDetailAction } from './actions'
import type { BggSearchResult } from '@/lib/bgg'
import he from 'he';

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<BggSearchResult[]>([])
  const [openingId, setOpeningId] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const found = await searchBggAction(query)
      setResults(found)
    })
  }

  const handleOpen = (bggId: number) => {
    setOpeningId(bggId)
    startTransition(async () => {
      await openGameDetailAction(bggId)
    })
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-neutral-10">Vyhledat hru</h1>

      <form onSubmit={handleSearch} className="mb-4 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Název hry..."
          className="flex-1 rounded-full border border-neutral-variant-80 bg-neutral-99 px-4 py-2 text-sm text-neutral-10"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-on hover:opacity-90"
        >
          Hledat
        </button>
      </form>

      {isPending && !openingId && <p className="text-sm text-neutral-40">Hledám...</p>}

      <ul className="divide-y divide-neutral-variant-90">
        {results.map((game) => (
          <li key={game.bggId}>
            <button
              onClick={() => handleOpen(game.bggId)}
              disabled={isPending}
              className="flex w-full items-center justify-between py-3 text-left hover:bg-neutral-90"
            >
              <span className="text-neutral-10">
                {he.decode(game.name)}
                {game.yearPublished && (
                  <span className="ml-2 text-sm text-neutral-40">({game.yearPublished})</span>
                )}
              </span>
              {openingId === game.bggId && (
                <span className="text-sm text-neutral-40">otevírám...</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}