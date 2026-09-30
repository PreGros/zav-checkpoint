import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('thing_statistics')
    .addColumn('thing_id', 'integer', (col) =>
      col
        .primaryKey()
        .references('thing.id')
        .onDelete('cascade')
    )

    .addColumn('users_rated', 'integer')
    .addColumn('average', 'numeric')
    .addColumn('bayes_average', 'numeric')
    .addColumn('stddev', 'numeric')
    .addColumn('median', 'numeric')

    .addColumn('owned', 'integer')
    .addColumn('trading', 'integer')
    .addColumn('wanting', 'integer')
    .addColumn('wishing', 'integer')

    .addColumn('num_comments', 'integer')
    .addColumn('num_weights', 'integer')
    .addColumn('average_weight', 'numeric')

    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )

    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('thing_statistics').execute()
}