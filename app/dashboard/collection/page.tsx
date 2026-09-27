import { auth } from '@/auth'
import { headers } from 'next/headers'
import { db } from '@/db'
import Link from 'next/link'

import { CollectionGrid } from './collection-grid'
import type { CollectionStatus } from '@/lib/collection-status'

export default async function CollectionPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) return null

  const games = await db
    .selectFrom('user_collection')
    .innerJoin(
      'board_game',
      'board_game.id',
      'user_collection.board_game_id'
    )
    .where(
      'user_collection.user_id',
      '=',
      session.user.id
    )
    .select([
      'board_game.id',
      'board_game.title',
      'board_game.year_published',
      'board_game.image_url',
      'user_collection.status',
    ])
    .orderBy('user_collection.added_at', 'desc')
    .execute()

  return (
    <div>
      <div className="mb-6 flex items-baseline justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-neutral-10">
            Moje kolekce
          </h1>

          <p className="mt-1 text-sm text-neutral-40">
            Spravuj svou sbírku deskových her.
          </p>
        </div>

        <span className="text-sm text-neutral-40">
          {games.length}{' '}
          {games.length === 1 ? 'hra' : 'her'}
        </span>
      </div>

      {games.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-variant-80 bg-neutral-99 p-12 text-center">
          <p className="text-neutral-40">
            Zatím tu nemáš žádné hry.{' '}
            <Link
              href="/dashboard/search"
              className="font-medium text-primary hover:underline"
            >
              Přidej první přes vyhledávání.
            </Link>
          </p>
        </div>
      ) : (
        <CollectionGrid
          games={games.map((game) => ({
            id: game.id,
            title: game.title,
            yearPublished: game.year_published,
            imageUrl: game.image_url,
            status:
              game.status as CollectionStatus,
          }))}
        />
      )}
    </div>
  )
}