import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('thing_rank')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('thing_id', 'integer', (col) =>
      col.notNull().references('thing.id').onDelete('cascade')
    )

    .addColumn('bgg_rank_id', 'integer', (col) => col.notNull())
    .addColumn('type', 'text', (col) => col.notNull())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('friendly_name', 'text', (col) => col.notNull())

    .addColumn('rank_value', 'integer')
    .addColumn('bayes_average', 'numeric')

    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )

    .addUniqueConstraint('thing_rank_unique', [
      'thing_id',
      'type',
      'bgg_rank_id',
    ])

    .execute()

  await db.schema
    .createIndex('thing_rank_thing_id_idx')
    .on('thing_rank')
    .column('thing_id')
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('thing_rank').execute()
}