import { Kysely, sql } from 'kysely'

const ALLOWED_STATUSES = [
  'own',
  'sold',
  'preordered',
  'wishlist',
  'want_to_sell',
  'want_to_buy',
]

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable('user_collection')
    .addColumn('status', 'text', (col) => col.notNull().defaultTo('own'))
    .execute()

  await sql`
    ALTER TABLE user_collection
    ADD CONSTRAINT user_collection_status_check
    CHECK (status IN (${sql.join(ALLOWED_STATUSES.map((s) => sql.lit(s)))}))
  `.execute(db)
}

export async function down(db: Kysely<any>): Promise<void> {
  await sql`
    ALTER TABLE user_collection
    DROP CONSTRAINT user_collection_status_check
  `.execute(db)

  await db.schema
    .alterTable('user_collection')
    .dropColumn('status')
    .execute()
}