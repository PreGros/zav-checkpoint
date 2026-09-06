import { db } from '@/db'

export interface ParticipantInput {
  userId: string | null
  displayName: string
  score: number | null
  isWinner: boolean
}

export interface CreatePlaySessionInput {
  boardGameId: number
  createdByUserId: string
  playedAt: Date
  durationMinutes: number | null
  notes: string | null
  participants: ParticipantInput[]
  expansionIds: number[]
}

export async function createPlaySession(input: CreatePlaySessionInput) {
  return db.transaction().execute(async (trx) => {
    const session = await trx
      .insertInto('play_session')
      .values({
        board_game_id: input.boardGameId,
        created_by_user_id: input.createdByUserId,
        played_at: input.playedAt.toISOString(),
        duration_minutes: input.durationMinutes,
        notes: input.notes,
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    if (input.participants.length > 0) {
      await trx
        .insertInto('play_session_participant')
        .values(
          input.participants.map((p) => ({
            play_session_id: session.id,
            user_id: p.userId,
            display_name: p.displayName,
            score: p.score,
            is_winner: p.isWinner,
          }))
        )
        .execute()
    }

    if (input.expansionIds.length > 0) {
      await trx
        .insertInto('play_session_expansion')
        .values(
          input.expansionIds.map((expansionId) => ({
            play_session_id: session.id,
            expansion_id: expansionId,
          }))
        )
        .execute()
    }

    return session.id
  })
}