'use client'

import { useMemo, useState } from 'react'
import { X } from 'lucide-react'

import { GameCard } from './game-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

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

export function CollectionGrid({
  games,
}: {
  games: CollectionGame[]
}) {
  const [query, setQuery] = useState('')
  const [activeStatuses, setActiveStatuses] = useState<
    Set<CollectionStatus>
  >(() => new Set())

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
      const matchesQuery = game.title
        .toLowerCase()
        .includes(query.toLowerCase())

      const matchesStatus =
        activeStatuses.size === 0 ||
        activeStatuses.has(game.status)

      return matchesQuery && matchesStatus
    })
  }, [games, query, activeStatuses])

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hledat v kolekci..."
          className="sm:w-72"
        />

        <div className="flex flex-wrap items-center gap-2">
          {activeStatuses.size > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setActiveStatuses(new Set())}
              aria-label="Zrušit filtry"
            >
              <X className="size-4" />
            </Button>
          )}

          {COLLECTION_STATUSES.map((status) => {
            const isActive = activeStatuses.has(status)
            const colors = COLLECTION_STATUS_COLORS[status]

            return (
              <Button
                key={status}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => toggleStatus(status)}
                className={`
                  rounded-full
                  ${colors.border}
                  ${colors.text}
                  ${colors.bg}
                  ${
                    isActive
                      ? 'opacity-100'
                      : 'opacity-40 hover:opacity-70'
                  }
                `}
              >
                {COLLECTION_STATUS_LABELS[status]}
              </Button>
            )
          })}
        </div>
      </div>

      {filteredGames.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-variant-80 bg-neutral-99 p-12 text-center">
          <p className="text-neutral-40">
            Žádné hry neodpovídají filtru.
          </p>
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