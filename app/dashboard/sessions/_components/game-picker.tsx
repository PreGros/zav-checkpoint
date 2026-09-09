'use client'

import { useState, useTransition } from 'react'
import { searchLocalGamesAction } from '../actions'

interface GameResult {
  id: number
  title: string
  year_published: number | null
  thumbnail_url: string | null
}

export function GamePicker({ onSelect }: { onSelect: (game: { id: number; title: string }) => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GameResult[]>([])
  const [isPending, startTransition] = useTransition()

  const handleChange = (value: string) => {
    setQuery(value)
    startTransition(async () => {
      const found = await searchLocalGamesAction(value)
      setResults(found)
    })
  }

  return (
    <div className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-5">
      <h2 className="mb-3 font-display text-lg font-semibold text-neutral-10">Vyber hru</h2>
      <input
        type="text"
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Hledat v katalogu..."
        className="w-full rounded-full border border-neutral-variant-80 bg-neutral-99 px-4 py-2 text-sm text-neutral-10"
        autoFocus
      />

      {isPending && <p className="mt-3 text-sm text-neutral-40">Hledám...</p>}

      {results.length > 0 && (
        <ul className="mt-3 divide-y divide-neutral-variant-90">
          {results.map((game) => (
            <li key={game.id}>
              <button
                type="button"
                onClick={() => onSelect({ id: game.id, title: game.title })}
                className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-neutral-90"
              >
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-neutral-90">
                  {game.thumbnail_url && (
                    <img src={game.thumbnail_url} alt={game.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <span className="text-neutral-10">
                  {game.title}
                  {game.year_published && (
                    <span className="ml-2 text-sm text-neutral-40">({game.year_published})</span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {query.trim() && !isPending && results.length === 0 && (
        <p className="mt-3 text-sm text-neutral-40">
          Nic nenalezeno. Hru musíš mít nejdřív staženou přes{' '}
          <a href="/dashboard/search" className="text-primary hover:underline">
            vyhledávání
          </a>
          .
        </p>
      )}
    </div>
  )
}