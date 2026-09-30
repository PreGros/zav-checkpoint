import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('user_collection')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('user_id', 'text', (col) =>
      col.notNull().references('user.id').onDelete('cascade')
    )
    .addColumn('thing_id', 'integer', (col) =>
      col.notNull().references('thing.id').onDelete('cascade')
    )
    .addColumn('added_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addUniqueConstraint('user_collection_user_thing_unique', [
      'user_id',
      'thing_id',
    ])
    .execute()

  await db.schema
    .createIndex('user_collection_thing_id_idx')
    .on('user_collection')
    .column('thing_id')
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('user_collection').execute()
}