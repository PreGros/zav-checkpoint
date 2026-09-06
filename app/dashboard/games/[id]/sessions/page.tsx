import { db } from '@/db'
import { notFound } from 'next/navigation'
import { SessionForm } from './session-form'

export default async function LogSessionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const gameId = Number(id)

  const game = await db
    .selectFrom('board_game')
    .where('id', '=', gameId)
    .select(['id', 'title'])
    .executeTakeFirst()

  if (!game) notFound()

  const expansions = await db
    .selectFrom('expansion')
    .where('base_game_id', '=', gameId)
    .select(['id', 'name'])
    .execute()

  return (
    <div>
      <h1>Zaznamenat partii: {game.title}</h1>
      <SessionForm boardGameId={game.id} expansions={expansions} />
    </div>
  )
}