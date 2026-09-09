'use client'

import { useState, useEffect, useTransition } from 'react'
import { useSession } from '@/lib/auth-client'
import { ParticipantRow, type ParticipantData } from './participant-row'
import { ParticipantInput } from '@/lib/play-sessions'

let keyCounter = 0
function newKey() {
  keyCounter += 1
  return `participant-${keyCounter}`
}

export interface SessionFormInitialData {
  playedAt: string
  durationMinutes: number | null
  notes: string | null
  participants: ParticipantData[]
  expansionIds: number[]
}

export function SessionForm({
  boardGameId,
  expansions,
  initialData,
  onSubmit,
}: {
  boardGameId: number
  expansions: { id: number; name: string }[]
  initialData?: SessionFormInitialData
  onSubmit: (data: {
    playedAt: string
    durationMinutes: number | null
    notes: string | null
    participants: ParticipantInput[]
    expansionIds: number[]
  }) => Promise<void>
}) {
  const { data: session } = useSession()
  const [playedAt, setPlayedAt] = useState(
    initialData?.playedAt ?? new Date().toISOString().slice(0, 16)
  )
  const [durationMinutes, setDurationMinutes] = useState(
    initialData?.durationMinutes?.toString() ?? ''
  )
  const [notes, setNotes] = useState(initialData?.notes ?? '')
  const [selectedExpansionIds, setSelectedExpansionIds] = useState<number[]>(
    initialData?.expansionIds ?? []
  )
  const [participants, setParticipants] = useState<ParticipantData[]>(
    initialData?.participants ?? []
  )
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (!initialData && session?.user && participants.length === 0) {
      setParticipants([
        {
          key: newKey(),
          userId: session.user.id,
          displayName: session.user.name,
          score: '',
          isWinner: false,
        },
      ])
    }
  }, [session, participants.length, initialData])

  const addParticipant = () => {
    setParticipants((prev) => [
      ...prev,
      { key: newKey(), userId: null, displayName: '', score: '', isWinner: false },
    ])
  }

  const updateParticipant = (key: string, updated: ParticipantData) => {
    setParticipants((prev) => prev.map((p) => (p.key === key ? updated : p)))
  }

  const removeParticipant = (key: string) => {
    setParticipants((prev) => prev.filter((p) => p.key !== key))
  }

  const toggleExpansion = (expansionId: number) => {
    setSelectedExpansionIds((prev) =>
      prev.includes(expansionId)
        ? prev.filter((id) => id !== expansionId)
        : [...prev, expansionId]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      await onSubmit({
        playedAt: new Date(playedAt).toISOString(),
        durationMinutes: durationMinutes ? Number(durationMinutes) : null,
        notes: notes || null,
        participants: participants
          .filter((p) => p.displayName.trim())
          .map((p) => ({
            userId: p.userId,
            displayName: p.displayName,
            score: p.score ? Number(p.score) : null,
            isWinner: p.isWinner,
          })),
        expansionIds: selectedExpansionIds,
      })
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Kdy se hrálo
        <input
          type="datetime-local"
          value={playedAt}
          onChange={(e) => setPlayedAt(e.target.value)}
          required
        />
      </label>

      <label>
        Délka (minuty)
        <input
          type="number"
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(e.target.value)}
        />
      </label>

      <label>
        Poznámka
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      {expansions.length > 0 && (
        <fieldset>
          <legend>Hrané expanze</legend>
          {expansions.map((exp) => (
            <label key={exp.id}>
              <input
                type="checkbox"
                checked={selectedExpansionIds.includes(exp.id)}
                onChange={() => toggleExpansion(exp.id)}
              />
              {exp.name}
            </label>
          ))}
        </fieldset>
      )}

      <fieldset>
        <legend>Hráči</legend>
        {participants.map((participant, index) => (
          <ParticipantRow
            key={participant.key}
            participant={participant}
            onChange={(updated) => updateParticipant(participant.key, updated)}
            onRemove={() => removeParticipant(participant.key)}
            removable={participants.length > 1}
            excludeUserIds={participants
              .filter((p) => p.key !== participant.key && p.userId)
              .map((p) => p.userId as string)}
          />
        ))}
        <button type="button" onClick={addParticipant}>
          + Přidat hráče
        </button>
      </fieldset>

      <button type="submit" disabled={isPending}>
        {isPending ? 'Ukládám...' : 'Uložit partii'}
      </button>
    </form>
  )
}