'use client'

import { useState, useEffect, useTransition } from 'react'
import { useSession } from '@/lib/auth-client'
import { ParticipantRow, type ParticipantData } from './participant-row'
import { createPlaySessionAction } from './actions'

let keyCounter = 0
function newKey() {
  keyCounter += 1
  return `participant-${keyCounter}`
}

export function SessionForm({
  boardGameId,
  expansions,
}: {
  boardGameId: number
  expansions: { id: number; name: string }[]
}) {
  const { data: session } = useSession()
  const [playedAt, setPlayedAt] = useState(new Date().toISOString().slice(0, 16))
  const [durationMinutes, setDurationMinutes] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedExpansionIds, setSelectedExpansionIds] = useState<number[]>([])
  const [participants, setParticipants] = useState<ParticipantData[]>([])
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (session?.user && participants.length === 0) {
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
  }, [session, participants.length])
  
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
      await createPlaySessionAction(boardGameId, {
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
            removable={index > 0}
            excludeUserIds={participants
              .filter((p) => p.key !== participant.key && p.userId)
              .map((p) => p.userId as string)
            }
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