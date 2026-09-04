import { auth } from '@/auth'
import { headers } from 'next/headers'
import { db } from '@/db'
import Link from 'next/link'

export default async function CollectionPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null // layout už session vynucuje, tohle je jen TS pojistka

  const games = await db
    .selectFrom('user_collection')
    .innerJoin('board_game', 'board_game.id', 'user_collection.board_game_id')
    .where('user_collection.user_id', '=', session.user.id)
    .select([
      'board_game.id',
      'board_game.title',
      'board_game.year_published',
      'board_game.thumbnail_url',
      'user_collection.added_at',
    ])
    .orderBy('user_collection.added_at', 'desc')
    .execute()

  return (
    <div>
      <h1>Moje kolekce ({games.length})</h1>
      {games.length === 0 ? (
        <p>Zatím tu nemáš žádné hry. Přidej první přes vyhledávání.</p>
      ) : (
        <ul>
          {games.map((game) => (
            <li key={game.id}>
              <Link href={`/dashboard/games/${game.id}`}>{game.title}</Link>
              {game.year_published ? ` (${game.year_published})` : ''}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}