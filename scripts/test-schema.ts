import { db } from '../db'

async function testSchema() {
  console.log('🎲 Vytvářím testovací hru...')
  const game = await db
    .insertInto('board_game')
    .values({
      title: 'Test: Too Many Bones',
      bgg_id: 192135,
      year_published: 2017,
      min_players: 1,
      max_players: 4,
    })
    .returning(['id', 'title'])
    .executeTakeFirstOrThrow()
  console.log('✅ Hra vytvořena:', game)

  console.log('🏷️  Vytvářím/aktualizuji testovací kategorii...')
    const category = await db
    .insertInto('category')
    .values({ bgg_id: 1022, name: 'Adventure' })
    .onConflict((oc) =>
        oc.column('bgg_id').doUpdateSet({ name: 'Adventure' })
    )
    .returning(['id', 'name'])
    .executeTakeFirstOrThrow()
    console.log('✅ Kategorie vytvořena/nalezena:', category)

  console.log('🔗 Propojuji hru s kategorií...')
  await db
    .insertInto('board_game_category')
    .values({ board_game_id: game.id, category_id: category.id })
    .execute()
  console.log('✅ Propojeno')

  console.log('👤 Hledám admin uživatele...')
  const admin = await db
    .selectFrom('user')
    .where('email', '=', 'thomas.zaviacic@gmail.com')
    .select(['id', 'email'])
    .executeTakeFirstOrThrow()
  console.log('✅ Admin nalezen:', admin)

  console.log('📚 Přidávám hru do kolekce...')
  await db
    .insertInto('user_collection')
    .values({ user_id: admin.id, board_game_id: game.id })
    .execute()
  console.log('✅ Přidáno do kolekce')

  console.log('\n🔍 Čtu hru zpátky s kategoriemi a vlastníky (JOIN)...')
  const result = await db
    .selectFrom('board_game')
    .where('board_game.id', '=', game.id)
    .leftJoin('board_game_category', 'board_game_category.board_game_id', 'board_game.id')
    .leftJoin('category', 'category.id', 'board_game_category.category_id')
    .leftJoin('user_collection', 'user_collection.board_game_id', 'board_game.id')
    .select([
      'board_game.title',
      'board_game.bgg_id',
      'category.name as category_name',
      'user_collection.user_id as owner_id',
    ])
    .execute()

  console.log('✅ Výsledek JOIN dotazu:')
  console.table(result)

  console.log('\n🎉 Test proběhl úspěšně! Testovací data zůstávají v databázi.')
  console.log(`   Pro smazání: DELETE FROM board_game WHERE id = ${game.id};`)
  console.log('   (cascade smaže i vazby v board_game_category a user_collection)')

  await db.destroy()
}

testSchema().catch((err) => {
  console.error('❌ Test selhal:', err)
  process.exit(1)
})