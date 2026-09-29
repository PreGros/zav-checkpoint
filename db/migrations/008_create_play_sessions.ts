import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('play_session')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('board_game_id', 'integer', (col) =>
      col.notNull().references('board_game.id').onDelete('restrict')
    )
    .addColumn('created_by_user_id', 'text', (col) =>
      col.notNull().references('user.id').onDelete('cascade')
    )
    .addColumn('played_at', 'timestamptz', (col) => col.notNull())
    .addColumn('duration_minutes', 'integer')
    .addColumn('notes', 'varchar(1000)')
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .execute()

  await db.schema
    .createTable('play_session_participant')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('play_session_id', 'integer', (col) =>
        col.notNull().references('play_session.id').onDelete('cascade')
    )
    .addColumn('user_id', 'text', (col) => col.references('user.id').onDelete('set null'))
    .addColumn('display_name', 'varchar(32)', (col) => col.notNull())
    .addColumn('score', 'integer')
    .addColumn('is_winner', 'boolean', (col) => col.notNull().defaultTo(false))
    .execute()

  await db.schema
    .createTable('play_session_expansion')
    .addColumn('play_session_id', 'integer', (col) =>
      col.notNull().references('play_session.id').onDelete('cascade')
    )
    .addColumn('expansion_id', 'integer', (col) =>
      col.notNull().references('expansion.id').onDelete('cascade')
    )
    .addPrimaryKeyConstraint('play_session_expansion_pk', [
      'play_session_id',
      'expansion_id',
    ])
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('play_session_expansion').execute()
  await db.schema.dropTable('play_session_participant').execute()
  await db.schema.dropTable('play_session').execute()
}