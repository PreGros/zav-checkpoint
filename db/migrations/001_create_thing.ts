import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createType('thing_type')
    .asEnum(['boardgame', 'boardgameexpansion', 'boardgameaccessory'])
    .execute()

  await db.schema
    .createTable('thing')
    .addColumn('id', 'serial', (col) => col.primaryKey())

    // BGG identity
    .addColumn('bgg_id', 'integer', (col) => col.notNull().unique())
    .addColumn('type', sql`thing_type`, (col) => col.notNull())

    // Basic metadata
    .addColumn('primary_name', 'text', (col) => col.notNull())
    .addColumn('description', 'text')
    .addColumn('thumbnail_url', 'text')
    .addColumn('image_url', 'text')
    .addColumn('year_published', 'integer')

    // Player / time information
    .addColumn('min_players', 'integer')
    .addColumn('max_players', 'integer')
    .addColumn('playing_time', 'integer')
    .addColumn('min_play_time', 'integer')
    .addColumn('max_play_time', 'integer')
    .addColumn('min_age', 'integer')

    .addColumn('is_enriched', 'boolean', (col) => col.notNull().defaultTo(false))

    // Internal metadata
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addColumn('bgg_fetched_at', 'timestamptz')

    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('thing').execute()
  await db.schema.dropType('thing_type').execute()
}