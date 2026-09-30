import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('thing_poll')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('thing_id', 'integer', (col) =>
      col.notNull().references('thing.id').onDelete('cascade')
    )
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('title', 'text', (col) => col.notNull())
    .addColumn('total_votes', 'integer', (col) => col.notNull())
    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addUniqueConstraint('thing_poll_unique', ['thing_id', 'name'])
    .execute()

  await db.schema
    .createIndex('thing_poll_thing_id_idx')
    .on('thing_poll')
    .column('thing_id')
    .execute()


  await db.schema
    .createTable('thing_poll_result')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('poll_id', 'integer', (col) =>
      col.notNull().references('thing_poll.id').onDelete('cascade')
    )

    .addColumn('group_key', 'text')
    .addColumn('level', 'integer')
    .addColumn('value', 'text', (col) => col.notNull())
    .addColumn('num_votes', 'integer', (col) => col.notNull())

    .execute()

  await db.schema
    .createIndex('thing_poll_result_poll_id_idx')
    .on('thing_poll_result')
    .column('poll_id')
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('thing_poll_result').execute()
  await db.schema.dropTable('thing_poll').execute()
}