import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  const tables = ['expansion', 'accessory']

  for (const table of tables) {
    await db.schema
      .createTable(table)
      .addColumn('id', 'serial', (col) => col.primaryKey())
      .addColumn('bgg_id', 'integer', (col) => col.notNull().unique())
      .addColumn('base_game_id', 'integer', (col) =>
        col.notNull().references('board_game.id').onDelete('cascade')
      )
      .addColumn('name', 'text', (col) => col.notNull())
      .addColumn('year_published', 'integer')
      .addColumn('description', 'text')
      .addColumn('image_url', 'text')
      .addColumn('thumbnail_url', 'text')
      .addColumn('created_at', 'timestamptz', (col) =>
        col.notNull().defaultTo(sql`now()`)
      )
      .execute()
  }
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('accessory').execute()
  await db.schema.dropTable('expansion').execute()
}