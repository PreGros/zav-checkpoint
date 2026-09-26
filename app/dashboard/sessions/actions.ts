'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { searchUsers } from '@/lib/users-search'
import { searchLocalGames } from '@/lib/local-games-search'
import { createPlaySession, deletePlaySession, leavePlaySession, updatePlaySessionOwner, updatePlaySessionParticipant, type ParticipantInput } from '@/lib/play-sessions'
import { db } from '@/db'

export async function searchUsersAction(query: string) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')
  return searchUsers(query, session.user.id)
}

export async function searchLocalGamesAction(query: string) {
  return searchLocalGames(query)
}

export async function getOwnedExpansionsAction(gameId: number) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  return db
    .selectFrom('expansion')
    .innerJoin('user_owned_expansion', (join) =>
      join
        .onRef('user_owned_expansion.expansion_id', '=', 'expansion.id')
        .on('user_owned_expansion.user_id', '=', session.user.id)
    )
    .where('base_game_id', '=', gameId)
    .select(['expansion.id', 'expansion.name'])
    .execute()
}

export async function createPlaySessionAction(
  boardGameId: number,
  data: {
    playedAt: string
    durationMinutes: number | null
    notes: string | null
    participants: ParticipantInput[]
    expansionIds: number[]
  }
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  if (data.participants.length > 20) throw new Error('Tak velký stůl pro tolik lidí neexistuje. Zkontroluj počet účastníků.')

  const sessionId = await createPlaySession({
    boardGameId,
    createdByUserId: session.user.id,
    playedAt: new Date(data.playedAt),
    durationMinutes: data.durationMinutes,
    notes: data.notes,
    participants: data.participants,
    expansionIds: data.expansionIds,
  })

  revalidatePath('/dashboard/sessions')
  revalidatePath(`/dashboard/games/${boardGameId}`)
  redirect(`/dashboard/sessions`)
}

export async function updatePlaySessionAction(
  boardGameId: number,
  sessionId: number,
  data: {
    playedAt: string
    durationMinutes: number | null
    notes: string | null
    participants: ParticipantInput[]
    expansionIds: number[]
  }
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  if (data.participants.length > 20) throw new Error('Tak velký stůl pro tolik lidí neexistuje. Zkontroluj počet účastníků.')

  const playSession = await db
    .selectFrom('play_session')
    .where('id', '=', sessionId)
    .select('created_by_user_id')
    .executeTakeFirst()

  if (!playSession) {
    throw new Error('Partie neexistuje')
  }

  const isParticipant = await db
    .selectFrom('play_session_participant')
    .where('play_session_id', '=', sessionId)
    .where('user_id', '=', session.user.id)
    .select('user_id')
    .executeTakeFirst()
  const isCreator = playSession.created_by_user_id === session.user.id
  if (!isParticipant && !isCreator) {
    throw new Error('Musíš být účastníkem partie')
  }

  const inNewParticipants = data.participants.some((p) => p.userId === session.user.id)
  if (!inNewParticipants && isCreator) {
    throw new Error('Jako tvůrce musíš být účastníkem partie')
  }

  if (isCreator) {
    await updatePlaySessionOwner({
      sessionId,
      playedAt: new Date(data.playedAt),
      durationMinutes: data.durationMinutes,
      notes: data.notes,
      participants: data.participants,
      expansionIds: data.expansionIds,
    })
  } else {
    await updatePlaySessionParticipant(
      session.user.id,
      {
        sessionId,
        playedAt: new Date(data.playedAt),
        durationMinutes: data.durationMinutes,
        notes: data.notes,
        participants: data.participants,
        expansionIds: data.expansionIds,
      }
    )
  }

  revalidatePath('/dashboard/sessions')
  revalidatePath(`/dashboard/games/${boardGameId}`)
  redirect(`/dashboard/sessions`)
}

export async function deleteSessionAction(sessionId: number) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  const playSession = await db
    .selectFrom('play_session')
    .where('id', '=', sessionId)
    .select('created_by_user_id')
    .executeTakeFirst()

  if (!playSession) {
    throw new Error('Partie neexistuje')
  }

  if (session.user.id !== playSession?.created_by_user_id) {
    throw new Error('Musíš být tvůrcem partie')
  }

  await deletePlaySession(sessionId)

  revalidatePath('/dashboard/sessions')
  redirect(`/dashboard/sessions`)
}

export async function leaveSessionAction(sessionId: number, userId: string) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  if (session.user.id !== userId) throw new Error('Opustit skupinu může pouze sám účastník.')

  const playSession = await db
    .selectFrom('play_session')
    .where('id', '=', sessionId)
    .select('created_by_user_id')
    .executeTakeFirst()

  if (!playSession) throw new Error('Daná partie neexistuje.')

  const isParticipant = await db
    .selectFrom('play_session_participant')
    .where('play_session_id', '=', sessionId)
    .where('user_id', '=', userId)
    .select('user_id')
    .executeTakeFirst()

  if (!isParticipant) throw new Error('Nejsi účastník partie.')

  await leavePlaySession(sessionId, userId)

  revalidatePath('/dashboard/sessions')
  redirect(`/dashboard/sessions`)
}