import Link from 'next/link'
import { db } from '@/db'

export default async function PlayersPage() {
  const players = await db
    .selectFrom('user')
    .where('isPublic', '=', true)
    .select(['id', 'name'])
    .execute()

  return (
    <div>
      <h1>Veřejné kolekce hráčů</h1>
      {players.length === 0 ? (
        <p>Zatím žádný hráč nemá veřejnou kolekci.</p>
      ) : (
        <ul>
          {players.map((player) => (
            <li key={player.id}>
              <Link href={`/players/${player.id}`}>{player.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}