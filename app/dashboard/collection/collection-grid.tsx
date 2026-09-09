'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { GameCard } from './game-card'
import {
  COLLECTION_STATUSES,
  COLLECTION_STATUS_LABELS,
  COLLECTION_STATUS_COLORS,
  type CollectionStatus,
} from '@/lib/collection-status'

export interface CollectionGame {
  id: number
  title: string
  yearPublished: number | null
  imageUrl: string | null
  status: CollectionStatus
}

export function CollectionGrid({ games }: { games: CollectionGame[] }) {
  const [query, setQuery] = useState('')
  const [activeStatuses, setActiveStatuses] = useState<Set<CollectionStatus>>(
    () => new Set()
  )

  const toggleStatus = (status: CollectionStatus) => {
    setActiveStatuses((prev) => {
      const next = new Set(prev)
      if (next.has(status)) {
        next.delete(status)
      } else {
        next.add(status)
      }
      return next
    })
  }

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchesQuery = game.title.toLowerCase().includes(query.toLowerCase())
      const matchesStatus =
        activeStatuses.size === 0 || activeStatuses.has(game.status)
      return matchesQuery && matchesStatus
    })
  }, [games, query, activeStatuses])

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hledat v kolekci..."
          className="rounded-full border border-neutral-variant-80 bg-neutral-99 px-4 py-2 text-sm text-neutral-10 sm:w-64"
        />

        <div className="flex flex-wrap gap-2">
            <button
                onClick={() => setActiveStatuses(new Set())}
                className={`rounded-full border border-error px-3 py-1 text-xs font-medium ${
                    activeStatuses.size === 0 ? 'hidden' : ''
                }`}
            >
                X
            </button>
            {COLLECTION_STATUSES.map((status) => {
            const isActive = activeStatuses.has(status)
            const colors = COLLECTION_STATUS_COLORS[status]
            return (
                <button
                key={status}
                onClick={() => toggleStatus(status)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-opacity ${colors.border} ${colors.text} ${colors.bg} ${
                    isActive ? 'opacity-100' : 'opacity-40 hover:opacity-70'
                }`}
                >
                {COLLECTION_STATUS_LABELS[status]}
                </button>
            )
            })}
        </div>
      </div>

      {filteredGames.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-variant-80 bg-neutral-99 p-12 text-center">
          <p className="text-neutral-40">Žádné hry neodpovídají filtru.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredGames.map((game) => (
            <GameCard
              key={game.id}
              id={game.id}
              title={game.title}
              yearPublished={game.yearPublished}
              imageUrl={game.imageUrl}
              status={game.status}
            />
          ))}
        </div>
      )}
    </div>
  )
}