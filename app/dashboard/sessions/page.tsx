import Link from 'next/link'
import { Plus } from 'lucide-react'
import { headers } from 'next/headers'

import { auth } from '@/auth'
import { db } from '@/db'

import { Button } from '@/components/ui/button'
import { SessionCard } from './_components/sessionCard'

export default async function SessionsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) return null

  const userId = session.user.id

  const playSessions = await db
    .selectFrom('play_session')
    .innerJoin(
      'board_game',
      'board_game.id',
      'play_session.board_game_id'
    )
    .where((eb) =>
      eb.or([
        eb(
          'play_session.created_by_user_id',
          '=',
          userId
        ),
        eb(
          'play_session.id',
          'in',
          (eb2) =>
            eb2
              .selectFrom(
                'play_session_participant'
              )
              .where('user_id', '=', userId)
              .select('play_session_id')
        ),
      ])
    )
    .select([
      'play_session.id',
      'play_session.created_by_user_id',
      'play_session.played_at',
      'play_session.duration_minutes',
      'play_session.notes',
      'board_game.id as board_game_id',
      'board_game.title as game_title',
    ])
    .orderBy(
      'play_session.played_at',
      'desc'
    )
    .execute()

  const sessionIds = playSessions.map(
    (playSession) => playSession.id
  )

  const participants =
    sessionIds.length > 0
      ? await db
          .selectFrom(
            'play_session_participant'
          )
          .where(
            'play_session_id',
            'in',
            sessionIds
          )
          .select([
            'play_session_id',
            'user_id',
            'display_name',
            'is_winner',
            'score',
          ])
          .execute()
      : []

  const participantsBySessionId = new Map<
    number,
    typeof participants
  >()

  for (const participant of participants) {
    const list =
      participantsBySessionId.get(
        participant.play_session_id
      ) ?? []

    list.push(participant)

    participantsBySessionId.set(
      participant.play_session_id,
      list
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
  <div>
    <h1 className="font-display text-3xl font-semibold text-neutral-10">
      Herní historie
    </h1>

    <p className="mt-1 text-sm text-neutral-40">
      Přehled odehraných partií a jejich výsledků.
    </p>
  </div>

  <Button
    nativeButton={false}
    className="mt-6"
    render={
      <Link href="/dashboard/sessions/new" />
    }
  >
    <Plus className="size-4" />
    Nová partie
  </Button>
</div>

      {playSessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-variant-80 bg-neutral-99 p-12 text-center">
          <p className="text-neutral-40">
            Zatím jsi nezaznamenal žádnou
            partii.
          </p>

          <Button
            nativeButton={false}
            className="mt-4"
            render={
              <Link href="/dashboard/sessions/new" />
            }
          >
            <Plus className="size-4" />
            Zaznamenat první partii
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {playSessions.map(
            (playSession) => (
              <SessionCard
                key={playSession.id}
                playSession={playSession}
                participants={
                  participantsBySessionId.get(
                    playSession.id
                  ) ?? []
                }
                userId={userId}
              />
            )
          )}
        </div>
      )}
    </div>
  )
}