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

function assertNoDuplicateParticipants(participants: ParticipantInput[]) {
  const userIds = participants.map((p) => p.userId).filter((id): id is string => id !== null)
  const uniqueUserIds = new Set(userIds)

  if (uniqueUserIds.size !== userIds.length) {
    throw new Error('Jeden hráč nemůže být v partii uvedený vícekrát')
  }
}

export async function createPlaySession(input: CreatePlaySessionInput) {
  assertNoDuplicateParticipants(input.participants)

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

export interface UpdatePlaySessionInput {
  sessionId: number
  playedAt: Date
  durationMinutes: number | null
  notes: string | null
  participants: ParticipantInput[]
  expansionIds: number[]
}

export async function updatePlaySessionOwner(input: UpdatePlaySessionInput) {
  assertNoDuplicateParticipants(input.participants)
  
  return db.transaction().execute(async (trx) => {
    await trx
    .updateTable('play_session')
    .set({
      played_at: input.playedAt.toISOString(),
      duration_minutes: input.durationMinutes,
      notes: input.notes,
    })
    .where('id', '=', input.sessionId)
    .execute()

    await trx
      .deleteFrom('play_session_participant')
      .where('play_session_id', '=', input.sessionId)
      .execute()

    if (input.participants.length > 0) {
      await trx
        .insertInto('play_session_participant')
        .values(
          input.participants.map((p) => ({
            play_session_id: input.sessionId,
            user_id: p.userId,
            display_name: p.displayName,
            score: p.score,
            is_winner: p.isWinner,
          }))
        )
        .execute()
    }

    await trx
      .deleteFrom('play_session_expansion')
      .where('play_session_id', '=', input.sessionId)
      .execute()

    if (input.expansionIds.length > 0) {
      await trx
        .insertInto('play_session_expansion')
        .values(
          input.expansionIds.map((expansionId) => ({
            play_session_id: input.sessionId,
            expansion_id: expansionId,
          }))
        )
        .execute()
    }
  })
}

export async function updatePlaySessionParticipant(participantId: string, input: UpdatePlaySessionInput) {
  return db.transaction().execute(async (trx) => {
    await trx
      .updateTable('play_session')
      .set({
        notes: input.notes,
      })
      .where('id', '=', input.sessionId)
      .execute()

    const participant = input.participants.find(
      (p) => p.userId === participantId,
    )

    if (participant) {
      await trx
        .updateTable('play_session_participant')
        .set({
          display_name: participant.displayName,
          score: participant.score,
          is_winner: participant.isWinner,
        })
        .where('play_session_id', '=', input.sessionId)
        .where('user_id', '=', participantId)
        .execute()
    } else {
      await trx
        .deleteFrom('play_session_participant')
        .where('play_session_id', '=', input.sessionId)
        .where('user_id', '=', participantId)
        .execute()
    }
  })
}

export async function deletePlaySession(sessionId: number) {
  return db
      .deleteFrom('play_session')
      .where('id', '=', sessionId)
      .execute()
}

export async function leavePlaySession(sessionId: number, userId: string) {
  return db
      .deleteFrom('play_session_participant')
      .where('play_session_id', '=', sessionId)
      .where('user_id', '=', userId)
      .execute()
}