import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  const tables = ['session_invite_whitelist', 'session_invite_blacklist']

  for (const table of tables) {
    await db.schema
        .createTable(table)
        .addColumn('user_id', 'text', (col) => 
            col
                .notNull()
                .references('user.id')
                .onDelete('cascade')
        )
        .addColumn('target_user_id', 'text', (col) =>
            col
                .notNull()
                .references('user.id')
                .onDelete('cascade')
        )
        .addColumn('created_at', 'timestamptz', (col) => 
            col.notNull().defaultTo(sql`now()`))
        .addPrimaryKeyConstraint(
            `${table}_pkey`,
            ['user_id', 'target_user_id']
        )
        .execute()
    
    await db.schema
        .createIndex(`${table}_target_user_id_idx`)
        .on(table)
        .column('target_user_id')
        .execute()
  }
}

export async function down(db: Kysely<any>): Promise<void> {
  const tables = ['session_invite_whitelist', 'session_invite_blacklist']
  for (const table of tables) {
    await db.schema.dropTable(table).execute()
  }
}