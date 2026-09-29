'use client'

import { useRef, useState, useTransition } from 'react'
import { searchUsersAction, userAllowCheck } from '../actions'
import { useSession } from '@/lib/auth-client'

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
  sessionCreatorId,
  excludeUserIds,
  isCreateMode,
}: {
  participant: ParticipantData
  onChange: (updated: ParticipantData) => void
  onRemove: () => void
  sessionCreatorId?: string
  isCreateMode: boolean
  excludeUserIds: string[]
}) {
  const { data: session } = useSession()

  const [searchResults, setSearchResults] = useState<
    { id: string; name: string; email: string }[]
  >([])

  const [isPending, startTransition] = useTransition()

  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleNameChange = (value: string) => {
    onChange({
      ...participant,
      displayName: value,
      userId: null,
    })

    if (value.length > 32) {
      alert('Jméno hráče nesmí být delší než 32 znaků')
      return
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (value.trim().length < 2) {
      setSearchResults([])
      return
    }

    searchTimeoutRef.current = setTimeout(() => {
      startTransition(async () => {
        const results = await searchUsersAction(value)

        setSearchResults(
          results.filter((u) => !excludeUserIds.includes(u.id))
        )
      })
    }, 400)
  }

  const handleSelectUser = async (user: {
    id: string
    name: string
    email: string
  }) => {
    if (await userAllowCheck(user.id)) {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }

      onChange({
        ...participant,
        userId: user.id,
        displayName: user.name,
      })

      setSearchResults([])
    } else {
      alert('Tohoto uživatele nelze přidat do partie.')
    }
  }

  const canEdit =
    isCreateMode ||
    session?.user?.id === participant.userId ||
    session?.user?.id === sessionCreatorId

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-variant-90 bg-neutral-95 p-3">
      <div className="relative min-w-40 flex-1">
        <input
          type="text"
          maxLength={32}
          disabled={
            session?.user?.id === participant.userId ||
            (session?.user?.id !== sessionCreatorId && !isCreateMode)
          }
          value={participant.displayName}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Jméno hráče"
          className="w-full rounded-full border border-neutral-variant-80 bg-neutral-99 px-3 py-1.5 text-sm text-neutral-10 disabled:opacity-50"
        />

        {participant.userId && (
          <div className="absolute -top-2 left-2 flex gap-1">
            <span
              className={`rounded-full ${
                participant.userId === sessionCreatorId
                  ? 'bg-tertiary-container'
                  : 'bg-secondary-container'
              } px-1.5 py-0.5 text-[10px] font-medium text-neutral-10`}
            >
              {participant.userId === sessionCreatorId
                ? 'Tvůrce'
                : 'Uživatel'}
            </span>

            {session?.user?.id === participant.userId && (
              <span className="rounded-full bg-primary-container px-1.5 py-0.5 text-[10px] font-medium text-neutral-10">
                Já
              </span>
            )}
          </div>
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
                  {user.name}{' '}
                  <span className="text-neutral-40">
                    ({user.email})
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <input
        type="number"
        disabled={!canEdit}
        value={participant.score}
        onChange={(e) =>
          onChange({ ...participant, score: e.target.value })
        }
        placeholder="Skóre"
        className="w-20 rounded-full border border-neutral-variant-80 bg-neutral-99 px-3 py-1.5 text-sm text-neutral-10 disabled:opacity-50"
      />

      <button
        type="button"
        disabled={!canEdit}
        onClick={() =>
          onChange({
            ...participant,
            isWinner: !participant.isWinner,
          })
        }
        className={
          participant.isWinner
            ? 'rounded-full bg-tertiary-container px-3 py-1.5 text-sm font-medium text-tertiary-on disabled:hover:bg-transparent disabled:opacity-50'
            : 'rounded-full border border-neutral-variant-80 px-3 py-1.5 text-sm text-neutral-40 hover:bg-neutral-90 disabled:hover:bg-transparent disabled:opacity-50'
        }
      >
        🏆 Vítěz
      </button>

      <button
        type="button"
        disabled={!canEdit || participant.userId === sessionCreatorId}
        onClick={onRemove}
        className="w-20 rounded-full border border-error px-3 py-1.5 text-sm text-error hover:bg-error-container disabled:opacity-50 disabled:hover:bg-transparent"
      >
        Odebrat
      </button>
    </div>
  )
}