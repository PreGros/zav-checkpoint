import { Kysely, sql } from 'kysely'

const links = [
  ['thing_category', 'category_id', 'category'],
  ['thing_mechanic', 'mechanic_id', 'mechanic'],
  ['thing_family', 'family_id', 'family'],
  ['thing_designer', 'designer_id', 'designer'],
  ['thing_publisher', 'publisher_id', 'publisher'],
  ['thing_artist', 'artist_id', 'artist'],
] as const

export async function up(db: Kysely<any>): Promise<void> {
  for (const [tableName, columnName, referencedTable] of links) {
    await db.schema
      .createTable(tableName)
      .addColumn('thing_id', 'integer', (col) =>
        col.notNull().references('thing.id').onDelete('cascade')
      )
      .addColumn(columnName, 'integer', (col) =>
        col.notNull().references(`${referencedTable}.id`).onDelete('cascade')
      )
      .addColumn('created_at', 'timestamptz', (col) =>
        col.notNull().defaultTo(sql`now()`)
      )
      .addPrimaryKeyConstraint(`${tableName}_pk`, ['thing_id', columnName])
      .execute()

    await db.schema
      .createIndex(`${tableName}_${columnName}_idx`)
      .on(tableName)
      .column(columnName)
      .execute()
  }
}

export async function down(db: Kysely<any>): Promise<void> {
  for (const [tableName] of [...links].reverse()) {
    await db.schema.dropTable(tableName).execute()
  }
}