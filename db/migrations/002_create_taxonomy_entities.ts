import { Kysely, sql } from 'kysely'

const tables = [
  'category',
  'mechanic',
  'family',
  'designer',
  'publisher',
  'artist',
] as const

export async function up(db: Kysely<any>): Promise<void> {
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
  for (const table of [...tables].reverse()) {
    await db.schema.dropTable(table).execute()
  }
}