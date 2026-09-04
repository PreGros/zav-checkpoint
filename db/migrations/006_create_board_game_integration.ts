import { Kysely } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('board_game_integration')
    .addColumn('board_game_id', 'integer', (col) =>
      col.notNull().references('board_game.id').onDelete('cascade')
    )
    .addColumn('integrated_game_id', 'integer', (col) =>
      col.notNull().references('board_game.id').onDelete('cascade')
    )
    .addPrimaryKeyConstraint('board_game_integration_pk', [
      'board_game_id',
      'integrated_game_id',
    ])
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('board_game_integration').execute()
}