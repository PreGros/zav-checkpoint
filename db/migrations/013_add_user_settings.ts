import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('user_settings')
    .addColumn('user_id', 'text', (col) =>
      col
        .notNull()
        .references('user.id')
        .onDelete('cascade')
    )
    .addColumn('session_invite_mode', 'text', (col) => 
        col
            .notNull()
            .defaultTo('all')
    )
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`)
    )
    .addPrimaryKeyConstraint('user_settings_pkey', ['user_id'])
    .addCheckConstraint(
      'user_settings_sesssion_invite_mode_check',
      sql`session_invite_mode IN ('all', 'whitelist', 'blacklist', 'none')`
    )
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
    await db.schema.dropTable('user_settings').execute()
}