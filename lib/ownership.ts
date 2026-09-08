import { db } from '@/db'

export async function updateExpansionOwnership(
  userId: string,
  add: number[],
  remove: number[]
) {
  await db.transaction().execute(async (trx) => {
    if (add.length > 0) {
      await trx
        .insertInto('user_owned_expansion')
        .values(add.map((expansionId) => ({ user_id: userId, expansion_id: expansionId })))
        .onConflict((oc) => oc.columns(['user_id', 'expansion_id']).doNothing())
        .execute()
    }

    if (remove.length > 0) {
      await trx
        .deleteFrom('user_owned_expansion')
        .where('user_id', '=', userId)
        .where('expansion_id', 'in', remove)
        .execute()
    }
  })
}

export async function updateAccessoryOwnership(
  userId: string,
  add: number[],
  remove: number[]
) {
  await db.transaction().execute(async (trx) => {
    if (add.length > 0) {
      await trx
        .insertInto('user_owned_accessory')
        .values(add.map((accessoryId) => ({ user_id: userId, accessory_id: accessoryId })))
        .onConflict((oc) => oc.columns(['user_id', 'accessory_id']).doNothing())
        .execute()
    }

    if (remove.length > 0) {
      await trx
        .deleteFrom('user_owned_accessory')
        .where('user_id', '=', userId)
        .where('accessory_id', 'in', remove)
        .execute()
    }
  })
}

export async function updateIntegrationOwnership(
  userId: string,
  add: number[],
  remove: number[]
) {
  await db.transaction().execute(async (trx) => {
    if (add.length > 0) {
      await trx
        .insertInto('user_collection')
        .values(add.map((integratedGameId) => ({ user_id: userId, board_game_id: integratedGameId })))
        .onConflict((oc) => oc.columns(['user_id', 'board_game_id']).doNothing())
        .execute()
    }

    if (remove.length > 0) {
      await trx
        .deleteFrom('user_collection')
        .where('user_id', '=', userId)
        .where('board_game_id', 'in', remove)
        .execute()
    }
  })
}