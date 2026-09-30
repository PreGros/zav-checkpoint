import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createType('thing_relation_type')
    .asEnum([
      'expansion',
      'accessory',
      'reimplementation',
      'integration',
    ])
    .execute()

  await db.schema
    .createTable('thing_relation')
    .addColumn('source_thing_id', 'integer', (col) =>
      col.notNull().references('thing.id').onDelete('cascade')
    )
    .addColumn('target_thing_id', 'integer', (col) =>
      col.notNull().references('thing.id').onDelete('cascade')
    )
    .addColumn('type', sql`thing_relation_type`, (col) => col.notNull())
    .addColumn('created_at', 'timestamptz', (col) =>
        col.notNull().defaultTo(sql`now()`)
    )

    .addPrimaryKeyConstraint('thing_relation_pk', [
      'source_thing_id',
      'target_thing_id',
      'type',
    ])

    .addCheckConstraint(
      'thing_relation_not_self',
      sql`source_thing_id <> target_thing_id`
    )

    .execute()

  await db.schema
    .createIndex('thing_relation_source_idx')
    .on('thing_relation')
    .columns(['source_thing_id', 'type'])
    .execute()

  await db.schema
    .createIndex('thing_relation_target_idx')
    .on('thing_relation')
    .columns(['target_thing_id', 'type'])
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('thing_relation').execute()
  await db.schema.dropType('thing_relation_type').execute()
}