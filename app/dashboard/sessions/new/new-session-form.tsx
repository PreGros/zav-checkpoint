'use client'

import { useState, useEffect, useTransition } from 'react'
import { GamePicker } from './game-picker'
import { getOwnedExpansionsAction } from './actions'
import { createPlaySessionAction } from '../../games/[id]/sessions/actions'
import { SessionForm } from '../../games/[id]/sessions/session-form'

export function NewSessionForm() {
  const [selectedGame, setSelectedGame] = useState<{ id: number; title: string } | null>(null)
  const [expansions, setExpansions] = useState<{ id: number; name: string }[]>([])
  const [isLoadingExpansions, startTransition] = useTransition()

  useEffect(() => {
    if (!selectedGame) return
    startTransition(async () => {
      const owned = await getOwnedExpansionsAction(selectedGame.id)
      setExpansions(owned)
    })
  }, [selectedGame])

  if (!selectedGame) {
    return <GamePicker onSelect={setSelectedGame} />
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-neutral-10">
          <span className="text-sm text-neutral-40">Hra: </span>
          <span className="font-medium">{selectedGame.title}</span>
        </p>
        <button
          type="button"
          onClick={() => setSelectedGame(null)}
          className="text-sm text-primary hover:underline"
        >
          Změnit hru
        </button>
      </div>

      {isLoadingExpansions ? (
        <p className="text-sm text-neutral-40">Načítám expanze...</p>
      ) : (
        <SessionForm
          boardGameId={selectedGame.id}
          expansions={expansions}
          onSubmit={(data) => createPlaySessionAction(selectedGame.id, data)}
        />
      )}
    </div>
  )
}