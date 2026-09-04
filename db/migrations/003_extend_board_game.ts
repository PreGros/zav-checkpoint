import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable('board_game')
    .addColumn('bgg_id', 'integer', (col) => col.unique())
    .addColumn('description', 'text')
    .addColumn('image_url', 'text')
    .addColumn('thumbnail_url', 'text')
    .addColumn('min_players', 'integer')
    .addColumn('max_players', 'integer')
    .addColumn('playing_time_minutes', 'integer')
    .addColumn('min_age', 'integer')
    .addColumn('bgg_rating', 'real')
    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable('board_game')
    .dropColumn('bgg_id')
    .dropColumn('description')
    .dropColumn('image_url')
    .dropColumn('thumbnail_url')
    .dropColumn('min_players')
    .dropColumn('max_players')
    .dropColumn('playing_time_minutes')
    .dropColumn('min_age')
    .dropColumn('bgg_rating')
    .dropColumn('updated_at')
    .execute()
}