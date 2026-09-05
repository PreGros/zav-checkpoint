import { importBggGame } from '../lib/bgg-import'
import { db } from '../db'

async function test() {
  console.log('🎲 Importuji Too Many Bones (bgg_id=192135)...')
  const gameId = await importBggGame(192135)
  console.log('✅ Hra importována, interní id:', gameId)

  console.log('\n📊 Kontrola výsledků...')

  const categories = await db
    .selectFrom('board_game_category')
    .innerJoin('category', 'category.id', 'board_game_category.category_id')
    .where('board_game_id', '=', gameId)
    .select(['category.name'])
    .execute()
  console.log('Kategorie:', categories.map((c) => c.name))

  const expansions = await db
    .selectFrom('expansion')
    .where('base_game_id', '=', gameId)
    .select(['name', 'is_enriched'])
    .execute()
  console.log(`Expanze (${expansions.length}):`, expansions.slice(0, 3))

  const accessories = await db
    .selectFrom('accessory')
    .where('base_game_id', '=', gameId)
    .select(['name', 'is_enriched'])
    .execute()
  console.log(`Accessories (${accessories.length}):`, accessories.slice(0, 3))

  const integrations = await db
    .selectFrom('board_game_integration')
    .innerJoin('board_game as integrated', 'integrated.id', 'board_game_integration.integrated_game_id')
    .where('board_game_integration.board_game_id', '=', gameId)
    .select(['integrated.title', 'integrated.is_enriched'])
    .execute()
  console.log('Integrace:', integrations)

  await db.destroy()
}

test().catch((err) => {
  console.error('❌ Test selhal:', err)
  process.exit(1)
})