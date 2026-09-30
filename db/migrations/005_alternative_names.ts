import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('thing_name')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('thing_id', 'integer', (col) =>
      col.notNull().references('thing.id').onDelete('cascade')
    )
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('sort_index', 'integer')
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addUniqueConstraint('thing_name_unique', ['thing_id', 'name'])
    .execute()

  await db.schema
    .createIndex('thing_name_thing_id_idx')
    .on('thing_name')
    .column('thing_id')
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('thing_name').execute()
}