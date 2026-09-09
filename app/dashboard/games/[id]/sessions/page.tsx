import { db } from '@/db'
import { notFound, redirect } from 'next/navigation'
import { SessionForm } from './session-form'
import { auth } from '@/auth'
import { headers } from 'next/headers'
import { createPlaySessionAction } from './actions'

export default async function LogSessionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const gameId = Number(id)

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/login')

  const game = await db
    .selectFrom('board_game')
    .where('id', '=', gameId)
    .select(['id', 'title'])
    .executeTakeFirst()

  if (!game) notFound()

  const expansions = await db
    .selectFrom('expansion')
    .innerJoin('user_owned_expansion', (join) =>
      join
        .onRef('user_owned_expansion.expansion_id', '=', 'expansion.id')
        .on('user_owned_expansion.user_id', '=',  session.user.id)
      )
    .where('base_game_id', '=', gameId)
    .select(['expansion.id', 'expansion.name'])
    .execute()

  return (
    <div>
      <h1>Zaznamenat partii: {game.title}</h1>
      <SessionForm
        boardGameId={game.id}
        expansions={expansions}
        onSubmit={createPlaySessionAction.bind(null, game.id)}
      />
    </div>
  )
}