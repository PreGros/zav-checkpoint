'use client'

import {
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react'

import {
  addUserToBlacklistAction,
  addUserToWhitelistAction,
  removeUserFromBlacklistAction,
  removeUserFromWhitelistAction,
  searchUsers,
  updateSessionInviteModeAction,
} from './actions'

import { SessionInviteMode } from '@/lib/profile/types'

type User = {
  id: string
  name: string
  email: string
}

type Props = {
  initialMode: SessionInviteMode
  initialWhitelist: User[]
  initialBlacklist: User[]
}

export function SessionInviteSettings({
  initialMode,
  initialWhitelist,
  initialBlacklist,
}: Props) {
  const [mode, setMode] = useState(initialMode)

  const [whitelist, setWhitelist] =
    useState(initialWhitelist)

  const [blacklist, setBlacklist] =
    useState(initialBlacklist)

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])

  const [isPending, startTransition] = useTransition()

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  )

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    if (search.trim().length < 2) {
      setSearchResults([])
      return
    }

    timeoutRef.current = setTimeout(() => {
      startTransition(async () => {
        const results = await searchUsers(search)

        const excludedIds =
          mode === 'whitelist'
            ? whitelist.map((user) => user.id)
            : blacklist.map((user) => user.id)

        setSearchResults(
          results.filter(
            (user) => !excludedIds.includes(user.id)
          )
        )
      })
    }, 300)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [search, mode, whitelist, blacklist])

  const handleModeChange = (newMode: SessionInviteMode) => {
    const previous = mode

    setMode(newMode)

    startTransition(async () => {
      try {
        await updateSessionInviteModeAction(newMode)
      } catch {
        setMode(previous)
      }
    })
  }

  const handleAddUser = (user: User) => {
    startTransition(async () => {
      if (mode === 'whitelist') {
        await addUserToWhitelistAction(user.id)

        setWhitelist((current) => [
          ...current,
          user,
        ])
      }

      if (mode === 'blacklist') {
        await addUserToBlacklistAction(user.id)

        setBlacklist((current) => [
          ...current,
          user,
        ])
      }

      setSearch('')
      setSearchResults([])
    })
  }

  const handleRemoveUser = (userId: string) => {
    startTransition(async () => {
      if (mode === 'whitelist') {
        await removeUserFromWhitelistAction(userId)

        setWhitelist((current) =>
          current.filter((user) => user.id !== userId)
        )
      }

      if (mode === 'blacklist') {
        await removeUserFromBlacklistAction(userId)

        setBlacklist((current) =>
          current.filter((user) => user.id !== userId)
        )
      }
    })
  }

  const activeUsers =
    mode === 'whitelist'
      ? whitelist
      : mode === 'blacklist'
        ? blacklist
        : []

  return (
    <section className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-6">
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold text-neutral-10">
          Pozvánky do partií
        </h2>

        <p className="mt-1 text-sm text-neutral-40">
          Urči, kteří uživatelé tě mohou přidávat do partie.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ModeOption
          checked={mode === 'all'}
          title="Všichni"
          description="Kdokoliv tě může přidat do partie."
          onClick={() => handleModeChange('all')}
        />

        <ModeOption
          checked={mode === 'whitelist'}
          title="Pouze vybraní"
          description="Přidat tě mohou pouze uživatelé na whitelistu."
          onClick={() => handleModeChange('whitelist')}
        />

        <ModeOption
          checked={mode === 'blacklist'}
          title="Všichni kromě vybraných"
          description="Přidat tě mohou všichni kromě uživatelů na blacklistu."
          onClick={() => handleModeChange('blacklist')}
        />

        <ModeOption
          checked={mode === 'none'}
          title="Nikdo"
          description="Nikdo tě nemůže přidat do partie."
          onClick={() => handleModeChange('none')}
        />
      </div>

      {(mode === 'whitelist' || mode === 'blacklist') && (
        <div className="mt-6 border-t border-neutral-variant-90 pt-6">
          <h3 className="font-medium text-neutral-10">
            {mode === 'whitelist'
              ? 'Kdo může přidávat'
              : 'Kdo nesmí přidávat'}
          </h3>

          <div className="relative mt-4">
            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Vyhledat uživatele..."
              className="w-full rounded-lg border border-neutral-variant-80 px-3 py-2"
            />

            {searchResults.length > 0 && (
              <div className="absolute z-10 mt-1 w-full rounded-lg border border-neutral-variant-80 bg-neutral-99 shadow-lg">
                {searchResults.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleAddUser(user)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-neutral-95"
                  >
                    <div>
                      <p className="font-medium">
                        {user.name}
                      </p>

                      <p className="text-sm text-neutral-40">
                        {user.email}
                      </p>
                    </div>

                    <span>+</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2">
            {activeUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-lg border border-neutral-variant-90 p-3"
              >
                <div>
                  <p className="font-medium text-neutral-10">
                    {user.name}
                  </p>

                  <p className="text-sm text-neutral-40">
                    {user.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleRemoveUser(user.id)
                  }
                  disabled={isPending}
                  className="text-sm text-error"
                >
                  Odebrat
                </button>
              </div>
            ))}

            {activeUsers.length === 0 && (
              <p className="text-sm text-neutral-40">
                Zatím zde nejsou žádní uživatelé.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function ModeOption({
  checked,
  title,
  description,
  onClick,
}: {
  checked: boolean
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border p-4 text-left ${
        checked
          ? 'border-primary-40'
          : 'border-neutral-variant-80'
      }`}
    >
      <p className="font-medium text-neutral-10">
        {title}
      </p>

      <p className="mt-1 text-sm text-neutral-40">
        {description}
      </p>
    </button>
  )
}