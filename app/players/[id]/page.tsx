import { db } from '@/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function PlayerCollectionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const player = await db
    .selectFrom('user')
    .where('id', '=', id)
    .where('isPublic', '=', true)
    .select(['id', 'name'])
    .executeTakeFirst()

  if (!player) notFound()

  const games = await db
    .selectFrom('user_collection')
    .innerJoin('board_game', 'board_game.id', 'user_collection.board_game_id')
    .where('user_collection.user_id', '=', player.id)
    .select(['board_game.id', 'board_game.title', 'board_game.year_published'])
    .orderBy('user_collection.added_at', 'desc')
    .execute()

  return (
    <div>
      <h1>Kolekce: {player.name}</h1>
      {games.length === 0 ? (
        <p>Tenhle hráč zatím nemá žádné hry v kolekci.</p>
      ) : (
        <ul>
          {games.map((game) => (
            <li key={game.id}>
            <Link href={`/games/${game.id}`}>
              {game.title} {game.year_published ? `(${game.year_published})` : ''}
            </Link>
          </li>
          ))}
        </ul>
      )}
    </div>
  )
}