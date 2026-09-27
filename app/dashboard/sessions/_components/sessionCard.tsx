'use client'
import Link from 'next/link'
import { useTransition } from 'react'
import { deleteSessionAction, leaveSessionAction } from '../actions'

type Session = {
  id: number
  created_by_user_id: string
  played_at: Date
  duration_minutes: number | null
  notes: string | null
  board_game_id: number
  game_title: string
}

type Participant = {
  play_session_id: number
  user_id: string | null
  display_name: string
  is_winner: boolean
  score: number | null
}

type SessionCardProps = {
  playSession: Session
  participants: Participant[],
  userId: string
}

export function SessionCard({
  playSession,
  participants,
  userId,
}: SessionCardProps) {
  const [isPending, startTransition] = useTransition()


  const handleRemove = () => {
    if (!confirm(`Opravdu odebrat danou partii?`)) return
    startTransition(async () => {
      await deleteSessionAction(playSession.id)
    })
  }

  const handleLeave = () => {
    if (!confirm(`Opravdu opustit partii?`)) return
    startTransition(async () => {
      await leaveSessionAction(playSession.id, userId)
    })
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-variant-80 bg-neutral-99">
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              href={`/dashboard/games/${playSession.board_game_id}`}
              className="font-display text-lg font-semibold text-neutral-10 hover:text-primary"
            >
              {playSession.game_title}
            </Link>

            <p className="mt-1 text-sm text-neutral-40">
              {new Date(playSession.played_at).toLocaleDateString('cs-CZ')}
              {playSession.duration_minutes &&
                ` · ${playSession.duration_minutes} min`}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Link
              href={`/dashboard/sessions/edit?id=${playSession.board_game_id}&sessionId=${playSession.id}`}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-neutral-20 hover:bg-neutral-90"
            >
              ✏ Upravit
            </Link>

            {isPending ? (
              <span className="rounded-full px-3 py-1.5 text-sm font-medium text-neutral-20">
                ⏳ Probíhá akce...
              </span>
            ) : playSession.created_by_user_id === userId ? (
              <button
                type="button"
                onClick={handleRemove}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-error hover:bg-error-container"
              >
                🗑 Smazat
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLeave}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-error hover:bg-error-container"
              >
                ➜ Opustit
              </button>
            )}
          </div>
        </div>

        {/* Participants */}
        {participants.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {participants.map((participant, index) => (
              <div key={index} className="relative mt-2">
                <span
                  className={
                    participant.is_winner
                      ? 'block rounded-full bg-tertiary-container px-3 py-1 text-sm font-medium text-tertiary-on'
                      : 'block rounded-full bg-neutral-90 px-3 py-1 text-sm text-neutral-20'
                  }
                >
                  {participant.is_winner && '🏆 '}
                  {participant.display_name}

                  {participant.score !== null &&
                    ` · ${participant.score}`}
                </span>

                {participant.user_id && (
                  <div className="absolute -top-2 left-2 flex gap-1">
                    <span
                      className={`rounded-full ${
                        participant.user_id === playSession.created_by_user_id
                          ? 'bg-tertiary-container'
                          : 'bg-secondary-container'
                      } px-1.5 py-0.5 text-[10px] font-medium text-neutral-10`}
                    >
                      {participant.user_id === playSession.created_by_user_id
                        ? 'Tvůrce'
                        : 'Uživatel'}
                    </span>

                    {userId === participant.user_id && (
                      <span className="rounded-full bg-primary-container px-1.5 py-0.5 text-[10px] font-medium text-neutral-10">
                        Já
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Notes */}
        {playSession.notes && (
          <p className="mt-4 border-t border-neutral-variant-80 pt-3 text-sm text-neutral-40">
            {playSession.notes}
          </p>
        )}
      </div>
    </div>
  )
}