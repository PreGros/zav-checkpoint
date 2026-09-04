import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  const tables = ['category', 'mechanic', 'designer', 'publisher', 'artist']

  for (const table of tables) {
    await db.schema
      .createTable(table)
      .addColumn('id', 'serial', (col) => col.primaryKey())
      .addColumn('bgg_id', 'integer', (col) => col.notNull().unique())
      .addColumn('name', 'text', (col) => col.notNull())
      .addColumn('created_at', 'timestamptz', (col) =>
        col.notNull().defaultTo(sql`now()`)
      )
      .execute()
  }
}

export async function down(db: Kysely<any>): Promise<void> {
  const tables = ['artist', 'publisher', 'designer', 'mechanic', 'category']
  for (const table of tables) {
    await db.schema.dropTable(table).execute()
  }
}