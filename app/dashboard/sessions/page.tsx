import { db } from '@/db'
import { auth } from '@/auth'
import { headers } from 'next/headers'
import Link from 'next/link'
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
        eb('play_session.created_by_user_id', '=', userId),
        eb('play_session.id', 'in', (eb2) =>
          eb2
            .selectFrom('play_session_participant')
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
    .orderBy('play_session.played_at', 'desc')
    .execute()

  const sessionIds = playSessions.map((s) => s.id)

  const participants =
    sessionIds.length > 0
      ? await db
          .selectFrom('play_session_participant')
          .where('play_session_id', 'in', sessionIds)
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
      participantsBySessionId.get(participant.play_session_id) ?? []

    list.push(participant)
    participantsBySessionId.set(
      participant.play_session_id,
      list
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-neutral-10">
          Herní historie
        </h1>

        <Link
          href="/dashboard/sessions/new"
          className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-on hover:opacity-90"
        >
          + Nová partie
        </Link>
      </div>

      {playSessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-variant-80 bg-neutral-99 p-12 text-center">
          <p className="text-neutral-40">
            Zatím jsi nezaznamenal žádnou partii.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {playSessions.map((playSession) => (
            <SessionCard
              key={playSession.id}
              playSession={playSession}
              participants={
                participantsBySessionId.get(playSession.id) ?? []
              }
              userId={userId}
            />
          ))}
        </div>
      )}
    </div>
  )
}