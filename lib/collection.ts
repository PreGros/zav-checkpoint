import { db } from '@/db'
import { importBggGame } from './bgg-import'

export async function ensureGameImported(bggId: number): Promise<number> {
  const existing = await db
    .selectFrom('board_game')
    .where('bgg_id', '=', bggId)
    .select('id')
    .executeTakeFirst()

  if (existing) return existing.id
  return importBggGame(bggId)
}

export async function addGameToCollection(bggId: number, userId: string) {
  const gameId = await ensureGameImported(bggId)

  await db
    .insertInto('user_collection')
    .values({ user_id: userId, board_game_id: gameId })
    .onConflict((oc) => oc.columns(['user_id', 'board_game_id']).doNothing())
    .execute()

  return gameId
}

export async function addExistingGameToCollection(gameId: number, userId: string) {
  await db
    .insertInto('user_collection')
    .values({ user_id: userId, board_game_id: gameId })
    .onConflict((oc) => oc.columns(['user_id', 'board_game_id']).doNothing())
    .execute()
}