import { db } from '@/db'
import { auth } from '@/auth'
import { headers } from 'next/headers'
import Link from 'next/link'

export default async function SessionsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  const userId = session.user.id

  const sessions = await db
    .selectFrom('play_session')
    .innerJoin('board_game', 'board_game.id', 'play_session.board_game_id')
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
      'play_session.played_at',
      'play_session.duration_minutes',
      'play_session.notes',
      'board_game.id as board_game_id',
      'board_game.title as game_title',
    ])
    .orderBy('play_session.played_at', 'desc')
    .execute()

  const sessionIds = sessions.map((s) => s.id)

  const participants =
    sessionIds.length > 0
      ? await db
          .selectFrom('play_session_participant')
          .where('play_session_id', 'in', sessionIds)
          .select(['play_session_id', 'user_id', 'display_name', 'is_winner', 'score'])
          .execute()
      : []

  const participantsBySessionId = new Map<number, typeof participants>()
  for (const p of participants) {
    const list = participantsBySessionId.get(p.play_session_id) ?? []
    list.push(p)
    participantsBySessionId.set(p.play_session_id, list)
  }

  return (
    <div>
      <h1>Herní historie</h1>
      {sessions.length === 0 ? (
        <p>Zatím jsi nezaznamenal žádnou partii.</p>
      ) : (
        <ul>
          {sessions.map((s) => {
            const sessionParticipants = participantsBySessionId.get(s.id) ?? []
            const winner = sessionParticipants.find((p) => p.is_winner)

            return (
              <li key={s.id}>
                <Link href={`/dashboard/games/${s.board_game_id}`}>{s.game_title}</Link>
                {' — '}
                {new Date(s.played_at).toLocaleDateString('cs-CZ')}
                {s.duration_minutes && `, ${s.duration_minutes} min`}
                <ul>
                  {sessionParticipants.map((p, i) => (
                    <li key={i}>
                      {p.user_id ? p.display_name + ' ✅' : p.display_name}
                      {p.score !== null && ` (${p.score} bodů)`}
                      {p.is_winner && ' 🏆'}
                    </li>
                  ))}
                </ul>
                {s.notes && <p>{s.notes}</p>}
                <Link href={`/dashboard/games/${s.board_game_id}/sessions/${s.id}/edit`}>Upravit</Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}