import { db } from '@/db'
import { importBggGame } from './bgg-import'

export async function addGameToCollection(bggId: number, userId: string) {
    let game = await db
        .selectFrom('board_game')
        .where('bgg_id', '=', bggId)
        .select('id')
        .executeTakeFirst()

    if (!game) {
        const gameId = await importBggGame(bggId)
        game = { id: gameId}
    }

    await db
    .insertInto('user_collection')
    .values({
        user_id: userId,
        board_game_id: game.id
    })
    .onConflict((oc) => oc.columns(['user_id','board_game_id']).doNothing())
    .execute()

    return game.id
}