'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { searchLocalGames } from '@/lib/local-games-search'
import { db } from '@/db'

export async function searchLocalGamesAction(query: string) {
  return searchLocalGames(query)
}

export async function getOwnedExpansionsAction(gameId: number) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  return db
    .selectFrom('expansion')
    .innerJoin('user_owned_expansion', (join) =>
      join
        .onRef('user_owned_expansion.expansion_id', '=', 'expansion.id')
        .on('user_owned_expansion.user_id', '=', session.user.id)
    )
    .where('base_game_id', '=', gameId)
    .select(['expansion.id', 'expansion.name'])
    .execute()
}