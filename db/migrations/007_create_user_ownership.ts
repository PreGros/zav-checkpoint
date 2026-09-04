import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('user_collection')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('user_id', 'text', (col) =>
      col.notNull().references('user.id').onDelete('cascade')
    )
    .addColumn('board_game_id', 'integer', (col) =>
      col.notNull().references('board_game.id').onDelete('cascade')
    )
    .addColumn('added_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addUniqueConstraint('user_collection_user_game_unique', [
      'user_id',
      'board_game_id',
    ])
    .execute()

  await db.schema
    .createTable('user_owned_expansion')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('user_id', 'text', (col) =>
      col.notNull().references('user.id').onDelete('cascade')
    )
    .addColumn('expansion_id', 'integer', (col) =>
      col.notNull().references('expansion.id').onDelete('cascade')
    )
    .addColumn('added_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addUniqueConstraint('user_owned_expansion_unique', [
      'user_id',
      'expansion_id',
    ])
    .execute()

  await db.schema
    .createTable('user_owned_accessory')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('user_id', 'text', (col) =>
      col.notNull().references('user.id').onDelete('cascade')
    )
    .addColumn('accessory_id', 'integer', (col) =>
      col.notNull().references('accessory.id').onDelete('cascade')
    )
    .addColumn('added_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addUniqueConstraint('user_owned_accessory_unique', [
      'user_id',
      'accessory_id',
    ])
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('user_owned_accessory').execute()
  await db.schema.dropTable('user_owned_expansion').execute()
  await db.schema.dropTable('user_collection').execute()
}