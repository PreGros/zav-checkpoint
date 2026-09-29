'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/lib/auth-client'
import { ParticipantRow, type ParticipantData } from './participant-row'
import type { ParticipantInput } from '@/lib/play-sessions'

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

export type SessionFormMode = 'create' | 'edit'

function toDatetimeLocal(date: Date) {
  const offset = date.getTimezoneOffset()
  const localDate = new Date(date.getTime() - offset * 60_000)

  return localDate.toISOString().slice(0, 16)
}

export function SessionForm({
  mode,
  boardGameId,
  expansions,
  initialData,
  sessionCreatorId,
  onSubmit,
}: {
  mode: SessionFormMode
  boardGameId: number
  expansions: { id: number; name: string }[]
  initialData?: SessionFormInitialData
  sessionCreatorId?: string
  onSubmit: (data: {
    playedAt: string
    durationMinutes: number | null
    notes: string | null
    participants: ParticipantInput[]
    expansionIds: number[]
  }) => Promise<void>
}) {
  const router = useRouter()
  const { data: session } = useSession()
  const [playedAt, setPlayedAt] = useState(
    initialData?.playedAt ?? toDatetimeLocal(new Date())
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
    if (notes.length > 512) {
      alert('Poznámka nesmí být delší než 512 znaků')
      return
    }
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

  const isCreator = mode === 'create' || session?.user?.id === sessionCreatorId

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-neutral-40">Kdy se hrálo</span>
            <input
              type="datetime-local"
              disabled={!isCreator}
              value={playedAt}
              onChange={(e) => setPlayedAt(e.target.value)}
              required
              className="w-full rounded-lg border border-neutral-variant-80 bg-neutral-99 px-3 py-2 text-sm text-neutral-10 disabled:opacity-60"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-neutral-40">Délka (minuty)</span>
            <input
              type="number"
              disabled={!isCreator}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="w-full rounded-lg border border-neutral-variant-80 bg-neutral-99 px-3 py-2 text-sm text-neutral-10 disabled:opacity-60"
            />
          </label>
        </div>

        <label className="mt-4 block">
          <span className="mb-1 block text-sm font-medium text-neutral-40">Poznámka</span>
          <textarea
            value={notes}
            maxLength={512}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-neutral-variant-80 bg-neutral-99 px-3 py-2 text-sm text-neutral-10"
          />
        </label>
      </div>

      {expansions.length > 0 && (
        <div className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-5">
          <h2 className="mb-3 font-display text-lg font-semibold text-neutral-10">Hrané expanze</h2>
          <div className="flex flex-wrap gap-2">
            {expansions.map((exp) => {
              const isSelected = selectedExpansionIds.includes(exp.id)
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => toggleExpansion(exp.id)}
                  className={
                    isSelected
                      ? 'rounded-full bg-secondary-container px-3 py-1.5 text-sm font-medium text-neutral-10'
                      : 'rounded-full border border-neutral-variant-80 px-3 py-1.5 text-sm text-neutral-40 hover:bg-neutral-90'
                  }
                >
                  {exp.name}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-5">
        <h2 className="mb-3 font-display text-lg font-semibold text-neutral-10">Hráči</h2>
        <div className="space-y-2">
          {participants.map((participant, index) => (
            <ParticipantRow
              key={participant.key}
              participant={participant}
              onChange={(updated) => updateParticipant(participant.key, updated)}
              onRemove={() => removeParticipant(participant.key)}
              sessionCreatorId={sessionCreatorId}
              isCreateMode={mode === 'create'}
              excludeUserIds={participants
                .filter((p) => p.key !== participant.key && p.userId)
                .map((p) => p.userId as string)}
            />
          ))}
        </div>
        <button
          type="button"
          hidden={!isCreator}
          onClick={addParticipant}
          className="mt-3 rounded-full border border-dashed border-neutral-variant-80 px-4 py-2 text-sm text-neutral-40 hover:bg-neutral-90"
        >
          + Přidat hráče
        </button>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-neutral-variant-80 px-5 py-2.5 text-sm font-medium text-neutral-20 hover:bg-neutral-90"
        >
          Zrušit
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-on hover:opacity-90"
        >
          {isPending ? 'Ukládám...' : 'Uložit partii'}
        </button>
      </div>
    </form>
  )
}