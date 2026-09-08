import { auth } from '@/auth'
import { headers } from 'next/headers'
import { db } from '@/db'
import Link from 'next/link'

export default async function CollectionPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  const games = await db
    .selectFrom('user_collection')
    .innerJoin('board_game', 'board_game.id', 'user_collection.board_game_id')
    .where('user_collection.user_id', '=', session.user.id)
    .select([
      'board_game.id',
      'board_game.title',
      'board_game.year_published',
      'board_game.image_url',
    ])
    .orderBy('user_collection.added_at', 'desc')
    .execute()

  return (
    <div>
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="font-display text-3xl font-semibold text-neutral-10">
          Moje kolekce
        </h1>
        <span className="text-sm text-neutral-40">{games.length} her</span>
      </div>

      {games.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-variant-80 bg-neutral-99 p-12 text-center">
          <p className="text-neutral-40">
            Zatím tu nemáš žádné hry.{' '}
            <Link href="/dashboard/search" className="text-primary hover:underline">
              Přidej první přes vyhledávání.
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {games.map((game) => (
            <Link
              key={game.id}
              href={`/dashboard/games/${game.id}`}
              className="group overflow-hidden rounded-xl border border-neutral-variant-80 bg-neutral-99 transition-shadow hover:shadow-md"
            >
              <div className="aspect-square bg-neutral-90">
                {game.image_url && (
                  <img
                    src={game.image_url}
                    alt={game.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="p-3">
                <p className="truncate font-medium text-neutral-10 group-hover:text-primary">
                  {game.title}
                </p>
                {game.year_published && (
                  <p className="text-sm text-neutral-40">{game.year_published}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}