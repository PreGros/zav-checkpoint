import { Kysely } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  const links: Array<[string, string, string]> = [
    ['board_game_category', 'category_id', 'category'],
    ['board_game_mechanic', 'mechanic_id', 'mechanic'],
    ['board_game_designer', 'designer_id', 'designer'],
    ['board_game_publisher', 'publisher_id', 'publisher'],
    ['board_game_artist', 'artist_id', 'artist'],
  ]


  for (const [tableName, columnName, referencedTable] of links) {
    await db.schema
      .createTable(tableName)
      .addColumn('board_game_id', 'integer', (col) =>
        col.notNull().references('board_game.id').onDelete('cascade')
      )
      .addColumn(columnName, 'integer', (col) =>
        col.notNull().references(`${referencedTable}.id`).onDelete('cascade')
      )
      .addPrimaryKeyConstraint(`${tableName}_pk`, ['board_game_id', columnName])
      .execute()
  }
}

export async function down(db: Kysely<any>): Promise<void> {
  const tables = [
    'board_game_artist',
    'board_game_publisher',
    'board_game_designer',
    'board_game_mechanic',
    'board_game_category',
  ]
  for (const table of tables) {
    await db.schema.dropTable(table).execute()
  }
}