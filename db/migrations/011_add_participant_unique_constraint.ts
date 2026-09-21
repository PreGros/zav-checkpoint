import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await sql`
    CREATE UNIQUE INDEX play_session_participant_unique_user
    ON play_session_participant (play_session_id, user_id)
    WHERE user_id IS NOT NULL
  `.execute(db)
}

export async function down(db: Kysely<any>): Promise<void> {
  await sql`DROP INDEX play_session_participant_unique_user`.execute(db)
}