'use client'

import { useState, useEffect, useTransition } from 'react'
import { GamePicker } from './game-picker'
import { SessionForm, type SessionFormInitialData, type SessionFormMode } from './session-form'
import {
  createPlaySessionAction,
  updatePlaySessionAction,
  getOwnedExpansionsAction,
} from '../actions'
import type { ParticipantInput } from '@/lib/play-sessions'

export function SessionFormPage({
  mode,
  initialGame,
  initialExpansions,
  initialData,
  sessionId,
  sessionCreatorId,
}: {
  mode: SessionFormMode
  initialGame?: { id: number; title: string }
  initialExpansions?: { id: number; name: string }[]
  initialData?: SessionFormInitialData
  sessionId?: number
  sessionCreatorId?: string
}) {
  const [selectedGame, setSelectedGame] = useState(initialGame ?? null)
  const [expansions, setExpansions] = useState(initialExpansions ?? [])
  const [isLoadingExpansions, startTransition] = useTransition()

  useEffect(() => {
    if (!selectedGame || initialExpansions) return
    startTransition(async () => {
      const owned = await getOwnedExpansionsAction(selectedGame.id)
      setExpansions(owned)
    })
  }, [selectedGame, initialExpansions])

  if (!selectedGame) {
    return <GamePicker onSelect={setSelectedGame} />
  }

  const handleSubmit = async (data: {
    playedAt: string
    durationMinutes: number | null
    notes: string | null
    participants: ParticipantInput[]
    expansionIds: number[]
  }) => {
    if (sessionId) {
      await updatePlaySessionAction(selectedGame.id, sessionId, data)
    } else {
      await createPlaySessionAction(selectedGame.id, data)
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-neutral-10">
          <span className="text-sm text-neutral-40">Hra: </span>
          <span className="font-medium">{selectedGame.title}</span>
        </p>
        {!sessionId && !initialGame && (
          <button
            type="button"
            onClick={() => setSelectedGame(null)}
            className="text-sm text-primary hover:underline"
          >
            Změnit hru
          </button>
        )}
      </div>

      {isLoadingExpansions ? (
        <p className="text-sm text-neutral-40">Načítám expanze...</p>
      ) : (
        <SessionForm
          mode={mode}
          boardGameId={selectedGame.id}
          expansions={expansions}
          initialData={initialData}
          sessionCreatorId={sessionCreatorId}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}