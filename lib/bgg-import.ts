import { db } from '@/db'
import { fetchThings, type BggGameDetail } from './bgg'

const TAXONOMY_LINK_TYPES = {
  boardgamecategory: {
    table: 'category',
    linkTable: 'board_game_category',
    foreignKey: 'category_id',
  },
  boardgamemechanic: {
    table: 'mechanic',
    linkTable: 'board_game_mechanic',
    foreignKey: 'mechanic_id',
  },
  boardgamedesigner: {
    table: 'designer',
    linkTable: 'board_game_designer',
    foreignKey: 'designer_id',
  },
  boardgamepublisher: {
    table: 'publisher',
    linkTable: 'board_game_publisher',
    foreignKey: 'publisher_id',
  },
  boardgameartist: {
    table: 'artist',
    linkTable: 'board_game_artist',
    foreignKey: 'artist_id',
  },
} as const

async function upsertTaxonomyLinks(
  boardGameId: number,
  links: BggGameDetail['links']
) {
  for (const [bggType, config] of Object.entries(TAXONOMY_LINK_TYPES)) {
    const matchingLinks = links.filter((l) => l.type === bggType)

    for (const link of matchingLinks) {
      const entity = await db
        .insertInto(config.table)
        .values({
          bgg_id: link.id,
          name: link.value,
        })
        .onConflict((oc) =>
          oc.column('bgg_id').doUpdateSet({
            name: link.value,
          })
        )
        .returning('id')
        .executeTakeFirstOrThrow()

      await db
        .insertInto(config.linkTable)
        .values({
          board_game_id: boardGameId,
          [config.foreignKey]: entity.id,
        })
        .onConflict((oc) =>
          oc.columns(['board_game_id', config.foreignKey]).doNothing()
        )
        .execute()
    }
  }
}

async function createShallowStubs(
  boardGameId: number,
  links: BggGameDetail['links']
) {
  const expansionLinks = links.filter((l) => l.type === 'boardgameexpansion')
  for (const link of expansionLinks) {
    await db
      .insertInto('expansion')
      .values({
        bgg_id: link.id,
        base_game_id: boardGameId,
        name: link.value,
        is_enriched: false,
      })
      .onConflict((oc) => oc.column('bgg_id').doNothing())
      .execute()
  }

  const accessoryLinks = links.filter((l) => l.type === 'boardgameaccessory')
  for (const link of accessoryLinks) {
    await db
      .insertInto('accessory')
      .values({
        bgg_id: link.id,
        base_game_id: boardGameId,
        name: link.value,
        is_enriched: false,
      })
      .onConflict((oc) => oc.column('bgg_id').doNothing())
      .execute()
  }

  const integrationLinks = links.filter((l) => l.type === 'boardgameintegration')
  for (const link of integrationLinks) {
    const integratedGame = await db
      .insertInto('board_game')
      .values({
        bgg_id: link.id,
        title: link.value,
        is_enriched: false,
      })
      .onConflict((oc) => oc.column('bgg_id').doNothing())
      .returning('id')
      .executeTakeFirst()

    const integratedGameId =
      integratedGame?.id ??
      (
        await db
          .selectFrom('board_game')
          .where('bgg_id', '=', link.id)
          .select('id')
          .executeTakeFirstOrThrow()
      ).id

    await db
      .insertInto('board_game_integration')
      .values({ board_game_id: boardGameId, integrated_game_id: integratedGameId })
      .onConflict((oc) =>
        oc.columns(['board_game_id', 'integrated_game_id']).doNothing()
      )
      .execute()
  }
}

export async function importBggGame(bggId: number): Promise<number> {
  const [detail] = await fetchThings([bggId])
  if (!detail) throw new Error(`BGG hra s id ${bggId} nebyla nalezena`)

  const game = await db
    .insertInto('board_game')
    .values({
      bgg_id: detail.bggId,
      title: detail.title,
      year_published: detail.yearPublished,
      description: detail.description,
      image_url: detail.imageUrl,
      thumbnail_url: detail.thumbnailUrl,
      min_players: detail.minPlayers,
      max_players: detail.maxPlayers,
      playing_time_minutes: detail.playingTimeMinutes,
      min_age: detail.minAge,
      bgg_rating: detail.bggRating,
      is_enriched: true,
    })
    .onConflict((oc) => // idempotent
      oc.column('bgg_id').doUpdateSet({
        title: detail.title,
        year_published: detail.yearPublished,
        description: detail.description,
        image_url: detail.imageUrl,
        thumbnail_url: detail.thumbnailUrl,
        min_players: detail.minPlayers,
        max_players: detail.maxPlayers,
        playing_time_minutes: detail.playingTimeMinutes,
        min_age: detail.minAge,
        bgg_rating: detail.bggRating,
        is_enriched: true,
      })
    )
    .returning('id')
    .executeTakeFirstOrThrow()

  await upsertTaxonomyLinks(game.id, detail.links)
  await createShallowStubs(game.id, detail.links)

  return game.id
}









const BATCH_SIZE = 20

export async function enrichBatch(): Promise<number> {
  const pendingGames = await db
    .selectFrom('board_game')
    .where('is_enriched', '=', false)
    .select(['bgg_id'])
    .limit(BATCH_SIZE)
    .execute()

  let remaining = BATCH_SIZE - pendingGames.length

  const pendingExpansions =
    remaining > 0
      ? await db
          .selectFrom('expansion')
          .where('is_enriched', '=', false)
          .select(['id', 'bgg_id'])
          .limit(remaining)
          .execute()
      : []

  remaining -= pendingExpansions.length

  const pendingAccessories =
    remaining > 0
      ? await db
          .selectFrom('accessory')
          .where('is_enriched', '=', false)
          .select(['id', 'bgg_id'])
          .limit(remaining)
          .execute()
      : []

  const totalPending =
    pendingGames.length + pendingExpansions.length + pendingAccessories.length

  if (totalPending === 0) {
    return 0
  }

  console.log(
    `🔄 Obohacuji dávku: ${pendingGames.length} her, ${pendingExpansions.length} expanzí, ${pendingAccessories.length} accessories`
  )

  const allBggIds = [
    ...pendingGames.map((g) => g.bgg_id!),
    ...pendingExpansions.map((e) => e.bgg_id),
    ...pendingAccessories.map((a) => a.bgg_id),
  ]

  const details = await fetchThings(allBggIds)
  const detailsByBggId = new Map(details.map((d) => [d.bggId, d]))

  for (const game of pendingGames) {
    if (!detailsByBggId.has(game.bgg_id!)) continue
    await importBggGame(game.bgg_id!)
  }

  for (const expansion of pendingExpansions) {
    const detail = detailsByBggId.get(expansion.bgg_id)
    if (!detail) continue
    await db
      .updateTable('expansion')
      .set({
        year_published: detail.yearPublished,
        description: detail.description,
        image_url: detail.imageUrl,
        thumbnail_url: detail.thumbnailUrl,
        is_enriched: true,
      })
      .where('id', '=', expansion.id)
      .execute()
  }

  for (const accessory of pendingAccessories) {
    const detail = detailsByBggId.get(accessory.bgg_id)
    if (!detail) continue
    await db
      .updateTable('accessory')
      .set({
        year_published: detail.yearPublished,
        description: detail.description,
        image_url: detail.imageUrl,
        thumbnail_url: detail.thumbnailUrl,
        is_enriched: true,
      })
      .where('id', '=', accessory.id)
      .execute()
  }

  console.log(`✅ Dávka obohacena (${totalPending} položek)`)
  return totalPending
}