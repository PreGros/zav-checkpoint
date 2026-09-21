import { Kysely } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  const tables = ['board_game', 'expansion', 'accessory']

  for (const table of tables) {
    await db.schema
      .alterTable(table)
      .addColumn('is_enriched', 'boolean', (col) => col.notNull().defaultTo(true))
      .execute()
  }
}

export async function down(db: Kysely<any>): Promise<void> {
  const tables = ['accessory', 'expansion', 'board_game']
  for (const table of tables) {
    await db.schema.alterTable(table).dropColumn('is_enriched').execute()
  }
}