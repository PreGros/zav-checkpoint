import { db } from '@/db'
import { importBggGame } from './bgg-import'
import type { CollectionStatus } from './collection-status'

export async function ensureGameImported(bggId: number): Promise<number> {
  const existing = await db
    .selectFrom('board_game')
    .where('bgg_id', '=', bggId)
    .select('id')
    .executeTakeFirst()

  if (existing) return existing.id
  return importBggGame(bggId)
}

export async function setCollectionStatus(
  gameId: number,
  userId: string,
  status: CollectionStatus
) {
  await db
    .insertInto('user_collection')
    .values({ user_id: userId, board_game_id: gameId, status })
    .onConflict((oc) =>
      oc.columns(['user_id', 'board_game_id']).doUpdateSet({ status })
    )
    .execute()
}

export async function removeFromCollection(gameId: number, userId: string) {
  await db
    .deleteFrom('user_collection')
    .where('user_id', '=', userId)
    .where('board_game_id', '=', gameId)
    .execute()
}

export async function addGameToCollection(
  bggId: number,
  userId: string,
  status: CollectionStatus = 'own'
) {
  const gameId = await ensureGameImported(bggId)
  await setCollectionStatus(gameId, userId, status)
  return gameId
}