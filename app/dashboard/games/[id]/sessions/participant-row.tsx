'use client'

import { useState, useTransition } from 'react'
import { searchUsersAction } from './actions'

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
    <div>
      <input
        type="text"
        value={participant.userId ? participant.displayName + ' ✅' : participant.displayName}
        onChange={(e) => handleNameChange(e.target.value)}
        placeholder="Jméno hráče"
      />
      {/* {participant.userId && <span> ✅ </span>} */}

      {searchResults.length > 0 && (
        <ul>
          {searchResults.map((user) => (
            <li key={user.id}>
              <button type="button" onClick={() => handleSelectUser(user)}>
                {user.name} ({user.email})
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        type="number"
        value={participant.score}
        onChange={(e) => onChange({ ...participant, score: e.target.value })}
        placeholder="Skóre"
      />

      <label>
        <input
          type="checkbox"
          checked={participant.isWinner}
          onChange={(e) => onChange({ ...participant, isWinner: e.target.checked })}
        />
        Vítěz
      </label>

      {removable && (
        <button type="button" onClick={onRemove}>
          Odebrat
        </button>
      )}
    </div>
  )
}