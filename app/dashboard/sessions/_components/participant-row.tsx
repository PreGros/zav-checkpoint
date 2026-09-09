'use client'

import { useState, useTransition } from 'react'
import { searchUsersAction } from '../../games/[id]/sessions/actions'

export interface ParticipantData {
  key: string
  userId: string | null
  displayName: string
  score: string
  isWinner: boolean
}

export function ParticipantRow({
  participant,
  onChange,
  onRemove,
  removable,
  excludeUserIds,
}: {
  participant: ParticipantData
  onChange: (updated: ParticipantData) => void
  onRemove: () => void
  removable: boolean
  excludeUserIds: string[]
}) {
  const [searchResults, setSearchResults] = useState<{ id: string; name: string; email: string }[]>([])
  const [isPending, startTransition] = useTransition()

  const handleNameChange = (value: string) => {
    onChange({ ...participant, displayName: value, userId: null })

    if (value.trim().length >= 2) {
      startTransition(async () => {
        const results = await searchUsersAction(value)
        setSearchResults(results.filter((u) => !excludeUserIds.includes(u.id)))
      })
    } else {
      setSearchResults([])
    }
  }

  const handleSelectUser = (user: { id: string; name: string; email: string }) => {
    onChange({ ...participant, userId: user.id, displayName: user.name })
    setSearchResults([])
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-variant-90 bg-neutral-95 p-3">
      <div className="relative min-w-40 flex-1">
        <input
          type="text"
          value={participant.displayName}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Jméno hráče"
          className="w-full rounded-full border border-neutral-variant-80 bg-neutral-99 px-3 py-1.5 text-sm text-neutral-10"
        />
        {participant.userId && (
          <span className="absolute -top-2 right-2 rounded-full bg-secondary-container px-1.5 text-[10px] font-medium text-neutral-10">
            účet
          </span>
        )}

        {searchResults.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full rounded-lg border border-neutral-variant-80 bg-neutral-99 shadow-md">
            {searchResults.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => handleSelectUser(user)}
                  className="block w-full px-3 py-2 text-left text-sm text-neutral-20 hover:bg-neutral-90"
                >
                  {user.name} <span className="text-neutral-40">({user.email})</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <input
        type="number"
        value={participant.score}
        onChange={(e) => onChange({ ...participant, score: e.target.value })}
        placeholder="Skóre"
        className="w-20 rounded-full border border-neutral-variant-80 bg-neutral-99 px-3 py-1.5 text-sm text-neutral-10"
      />

      <button
        type="button"
        onClick={() => onChange({ ...participant, isWinner: !participant.isWinner })}
        className={
          participant.isWinner
            ? 'rounded-full bg-tertiary-container px-3 py-1.5 text-sm font-medium text-tertiary-on'
            : 'rounded-full border border-neutral-variant-80 px-3 py-1.5 text-sm text-neutral-40 hover:bg-neutral-90'
        }
      >
        🏆 Vítěz
      </button>

      {removable && (
        <button
          type="button"
          onClick={onRemove}
          className="rounded-full border border-error px-3 py-1.5 text-sm text-error hover:bg-error-container"
        >
          Odebrat
        </button>
      )}
    </div>
  )
}