import { db } from '@/db'
import { auth } from '@/auth'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { SessionFormPage } from '@/app/dashboard/sessions/_components/session-form-page'

function toDatetimeLocal(date: Date | string) {
  const d = new Date(date)
  const offset = d.getTimezoneOffset()
  const localDate = new Date(d.getTime() - offset * 60_000)

  return localDate.toISOString().slice(0, 16)
}

export default async function EditSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ id: string; sessionId: string }>
}) {
  const { id, sessionId } = await searchParams
  const gameId = Number(id)
  const playSessionId = Number(sessionId)

  const authSession = await auth.api.getSession({ headers: await headers() })
  if (!authSession) redirect('/login')

  const playSession_owner = await db
    .selectFrom('play_session')
    .where('id', '=', playSessionId)
    .select('created_by_user_id')
    .executeTakeFirst()

  if (!playSession_owner) notFound()

  const isCreator = playSession_owner.created_by_user_id === authSession.user.id

  const isParticipant = isCreator
    ? true
    : await db
        .selectFrom('play_session_participant')
        .where('play_session_id', '=', playSessionId)
        .where('user_id', '=', authSession.user.id)
        .select('id')
        .executeTakeFirst()
        .then((row) => !!row)

  if (!isParticipant) notFound()

  const [game, playSession, participants, expansionLinks, expansions] = await Promise.all([
    db.selectFrom('board_game').where('id', '=', gameId).select(['id', 'title']).executeTakeFirst(),
    db.selectFrom('play_session').where('id', '=', playSessionId).selectAll().executeTakeFirst(),
    db.selectFrom('play_session_participant').where('play_session_id', '=', playSessionId).selectAll().execute(),
    db.selectFrom('play_session_expansion').where('play_session_id', '=', playSessionId).select('expansion_id').execute(),
    db.selectFrom('expansion')
      .innerJoin('user_owned_expansion', (join) =>
        join.onRef('user_owned_expansion.expansion_id', '=', 'expansion.id').on('user_owned_expansion.user_id', '=', authSession.user.id)
      )
      .where('base_game_id', '=', gameId)
      .select(['expansion.id', 'expansion.name'])
      .execute(),
  ])

  if (!game || !playSession) notFound()

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-neutral-10">
        Upravit partii: {game.title}
      </h1>
      <SessionFormPage
        mode="edit"
        initialGame={game}
        initialExpansions={expansions}
        sessionId={playSessionId}
        sessionCreatorId={playSession.created_by_user_id}
        initialData={{
          playedAt: toDatetimeLocal(playSession.played_at),
          durationMinutes: playSession.duration_minutes,
          notes: playSession.notes,
          expansionIds: expansionLinks.map((e) => e.expansion_id),
          participants: participants.map((p) => ({
            key: `existing-${p.id}`,
            userId: p.user_id,
            displayName: p.display_name,
            score: p.score?.toString() ?? '',
            isWinner: p.is_winner,
          })),
        }}
      />
    </div>
  )
}