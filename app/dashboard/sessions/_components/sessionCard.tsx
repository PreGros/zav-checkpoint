'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import {
  LogOut,
  Pencil,
  Trash2,
  Trophy,
  User,
  Wrench,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

import {
  deleteSessionAction,
  leaveSessionAction,
} from '../actions'

import { MessageSquareText } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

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
  participants: Participant[]
  userId: string
}

export function SessionCard({
  playSession,
  participants,
  userId,
}: SessionCardProps) {
  const [isPending, startTransition] = useTransition()

  const isCreator =
    playSession.created_by_user_id === userId

  const handleDelete = () => {
    startTransition(async () => {
      await deleteSessionAction(playSession.id)
    })
  }

  const handleLeave = () => {
    startTransition(async () => {
      await leaveSessionAction(
        playSession.id,
        userId
      )
    })
  }

  return (
    <Card className="overflow-hidden rounded-xl p-0">
      <div className="p-5">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <Link
              href={`/dashboard/games/${playSession.board_game_id}`}
              className="font-display text-lg font-semibold text-neutral-10 transition-colors hover:text-primary"
            >
              {playSession.game_title}
            </Link>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-neutral-40">
              <span>
                {new Date(playSession.played_at).toLocaleString('cs-CZ', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
              </span>

              {playSession.duration_minutes !== null && (
                <>
                  <span>·</span>
                  <span>
                    {playSession.duration_minutes} min
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1">
            <Button
              nativeButton={false}
              variant="ghost"
              size="sm"
              disabled={isPending}
              render={
                <Link
                  href={`/dashboard/sessions/edit?id=${playSession.board_game_id}&sessionId=${playSession.id}`}
                />
              }
            >
              <Pencil className="size-4" />
              Upravit
            </Button>

            {isCreator ? (
              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      className="text-error hover:bg-error-container hover:text-error"
                    />
                  }
                >
                  <Trash2 className="size-4" />
                  Smazat
                </AlertDialogTrigger>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Smazat partii?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                      Partie hry „
                      {playSession.game_title}“ bude
                      trvale odstraněna včetně všech
                      zaznamenaných hráčů a výsledků.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel>
                      Zrušit
                    </AlertDialogCancel>

                    <AlertDialogAction
                      variant="destructive"
                      onClick={handleDelete}
                    >
                      Smazat partii
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      className="text-error hover:bg-error-container hover:text-error"
                    />
                  }
                >
                  <LogOut className="size-4" />
                  Opustit
                </AlertDialogTrigger>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Opustit partii?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                      Přestaneš být veden jako účastník
                      této partie hry „
                      {playSession.game_title}“.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel>
                      Zrušit
                    </AlertDialogCancel>

                    <AlertDialogAction
                      variant="destructive"
                      onClick={handleLeave}
                    >
                      Opustit partii
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        {participants.length > 0 && (
          <div className="mt-5 border-t border-neutral-variant-90 pt-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-neutral-40">
              Hráči
            </p>

            <div className="flex flex-wrap gap-2">
              {participants.map((participant, index) => {
                const participantIsCreator =
                  participant.user_id ===
                  playSession.created_by_user_id

                const participantIsCurrentUser =
                  participant.user_id === userId

                return (
                  <div
                    key={`${participant.play_session_id}-${participant.user_id ?? participant.display_name}-${index}`}
                    className={`
                      flex min-h-10 items-center gap-2 rounded-full border px-3 py-1.5
                      ${
                        participantIsCurrentUser
                          ? 'border-blue-300 bg-blue-100 text-blue-950'
                          : 'border-neutral-variant-80 bg-neutral-99 text-neutral-20'
                      }
                    `}
                  >
                    {participant.is_winner && (
                      <span title="Výherce">
                        <Trophy className="size-4 shrink-0 text-tertiary" />
                      </span>
                    )}

                    {participant.user_id && (
                      <span
                        title="Přihlášený uživatel"
                        className="flex shrink-0 items-center text-blue-700"
                      >
                        <User className="size-3.5" />
                      </span>
                    )}

                    {participantIsCreator && (
                      <span
                        title="Správce / tvůrce partie"
                        className="flex shrink-0 items-center text-neutral-40"
                      >
                        <Wrench className="size-3.5" />
                      </span>
                    )}

                    <span className="text-sm font-medium">
                      {participant.display_name}
                    </span>

                    {participant.score !== null && (
                      <>
                        <span className="text-xs text-neutral-variant-50">
                          ·
                        </span>

                        <span className="shrink-0 text-sm tabular-nums text-neutral-40">
                          {participant.score}
                        </span>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {playSession.notes && (
          <div className="mt-5 border-t border-neutral-variant-90 pt-4">
            <Dialog>
              <DialogTrigger
                render={
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-lg text-left text-sm text-neutral-40 transition-colors hover:text-neutral-10"
                  />
                }
              >
                <MessageSquareText className="size-4 shrink-0" />

                <span className="shrink-0 font-medium text-neutral-20">
                  Poznámka:
                </span>

                <span className="min-w-0 flex-1 truncate">
                  {playSession.notes}
                </span>
              </DialogTrigger>

              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>
                    Poznámka k partii
                  </DialogTitle>

                  <DialogDescription>
                    {playSession.game_title}
                  </DialogDescription>
                </DialogHeader>

                <div className="max-h-[60vh] overflow-y-auto">
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-neutral-20">
                    {playSession.notes}
                  </p>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {isPending && (
          <p className="mt-4 text-xs text-neutral-40">
            Provádím změnu…
          </p>
        )}
      </div>
    </Card>
  )
}