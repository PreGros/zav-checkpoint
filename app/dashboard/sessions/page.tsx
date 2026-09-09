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
          .select(['play_session_id', 'display_name', 'is_winner', 'score'])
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
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-neutral-10">Herní historie</h1>
        <Link
          href="/dashboard/sessions/new"
          className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-on hover:opacity-90"
        >
          + Nová partie
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-variant-80 bg-neutral-99 p-12 text-center">
          <p className="text-neutral-40">Zatím jsi nezaznamenal žádnou partii.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => {
            const sessionParticipants = participantsBySessionId.get(s.id) ?? []

            return (
              <div
                key={s.id}
                className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/dashboard/games/${s.board_game_id}`}
                      className="font-display text-lg font-semibold text-neutral-10 hover:text-primary"
                    >
                      {s.game_title}
                    </Link>
                    <p className="text-sm text-neutral-40">
                      {new Date(s.played_at).toLocaleDateString('cs-CZ')}
                      {s.duration_minutes && ` · ${s.duration_minutes} min`}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/sessions/edit?id=${s.board_game_id}&sessionId=${s.id}`}
                    className="rounded-full border border-neutral-variant-80 px-3 py-1 text-xs text-neutral-20 hover:bg-neutral-90"
                  >
                    Upravit
                  </Link>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {sessionParticipants.map((p, i) => (
                    <span
                      key={i}
                      className={
                        p.is_winner
                          ? 'rounded-full bg-tertiary-container px-3 py-1 text-sm font-medium text-tertiary-on'
                          : 'rounded-full bg-neutral-90 px-3 py-1 text-sm text-neutral-20'
                      }
                    >
                      {p.is_winner && '🏆 '}
                      {p.display_name}
                      {p.score !== null && ` · ${p.score}`}
                    </span>
                  ))}
                </div>

                {s.notes && <p className="mt-3 text-sm text-neutral-40">{s.notes}</p>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}