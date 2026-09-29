'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { searchUsers } from '@/lib/users-search'
import { searchLocalGames } from '@/lib/local-games-search'
import { createPlaySession, deletePlaySession, leavePlaySession, updatePlaySessionOwner, updatePlaySessionParticipant, type ParticipantInput } from '@/lib/play-sessions'
import { db } from '@/db'
import {
  canEditPlaySession,
  canDeletePlaySession,
  canLeavePlaySession,
} from '@/lib/permissions/play-sessions'

export async function userAllowCheck(addedUserId: string) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  const addedUserSettings = await db
    .selectFrom('user_settings')
    .where('user_id', '=', addedUserId)
    .select('session_invite_mode')
    .executeTakeFirstOrThrow()

  if (addedUserSettings.session_invite_mode === 'all') return true

  if (addedUserSettings.session_invite_mode === 'none') return false

  if (addedUserSettings.session_invite_mode === 'whitelist') {
    const isWhitelisted = await db
      .selectFrom('session_invite_whitelist')
      .where('user_id', '=', addedUserId)
      .where('target_user_id', '=', session.user.id)
      .select('user_id')
      .executeTakeFirst()

    return !!isWhitelisted
  }

  if (addedUserSettings.session_invite_mode === 'blacklist') {
    const isBlacklisted = await db
      .selectFrom('session_invite_blacklist')
      .where('user_id', '=', addedUserId)
      .where('target_user_id', '=', session.user.id)
      .select('user_id')
      .executeTakeFirst()

    return !isBlacklisted
  }

  return false // session invite mode: 'none'
}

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

  if (data.participants.some((p) => p.displayName.length > 32)) {
    throw new Error('Jméno účastníka nesmí být delší než 32 znaků.')
  }

  if (data.notes && data.notes.length > 512) throw new Error('Poznámka nesmí být delší než 512 znaků.')

  const userParticipants = data.participants.filter(
    (p): p is ParticipantInput & { userId: string } => (p.userId !== null && p.userId !== session.user.id)
  )

  for (const participant of userParticipants) {
    const allowCheck = await userAllowCheck(participant.userId)
    if (!allowCheck) {
      throw new Error(
        `Uživatele ${participant.displayName} nelze přidat do partie.`
      )
    }
  }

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

function getParticipantDifferences(
  oldParticipants: { user_id: string | null; display_name: string }[],
  newParticipants: ParticipantInput[]
) {
  const filteredOldParticipants = oldParticipants.filter((p) => p.user_id !== null)
  const filteredNewParticipants = newParticipants.filter(
    (p): p is ParticipantInput & { userId: string } => p.userId !== null
  )

  const oldParticipantIds = new Set(
  filteredOldParticipants.map((p) => p.user_id)
  )

  const addedParticipants = filteredNewParticipants.filter(
    (p) => !oldParticipantIds.has(p.userId)
  )

  return addedParticipants.map((p) => ({
    userId: p.userId,
    displayName: p.displayName,
  }))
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

  if (data.notes && data.notes.length > 512) throw new Error('Poznámka nesmí být delší než 512 znaků.')

  if (data.participants.some((p) => p.displayName.length > 32)) {
    throw new Error('Jméno účastníka nesmí být delší než 32 znaků.')
  }

  if (data.participants.length > 20) throw new Error('Tak velký stůl pro tolik lidí neexistuje. Zkontroluj počet účastníků.')

  const playSession = await db
    .selectFrom('play_session')
    .where('id', '=', sessionId)
    .select(['created_by_user_id','board_game_id'])
    .executeTakeFirst()

  if (!playSession) {
    throw new Error('Partie neexistuje')
  }



  const oldParticipants = await db
    .selectFrom('play_session_participant')
    .where('play_session_id', '=', sessionId)
    .select(['user_id','display_name'])
    .execute()



  const isParticipant = oldParticipants.some(
    (p) => p.user_id === session.user.id
  )
  const isCreator = playSession.created_by_user_id === session.user.id
  const isAdmin = false // TODO: Implement admin 

  if (
    !canEditPlaySession({
      isAdmin,
      isCreator,
      isParticipant,
    })
  ) {
    throw new Error('Nemáš oprávnění upravovat tuto partii')
  }

  const creatorIsStillParticipant = data.participants.some(
  (p) => p.userId === playSession.created_by_user_id
  )

  if (!creatorIsStillParticipant) {
    throw new Error('Tvůrce musí být účastníkem partie')
  }

  if (isCreator || isAdmin) {
    const participantDifferences = getParticipantDifferences(
      oldParticipants,
      data.participants
    )

    for (const { userId, displayName } of participantDifferences) {
      const allowCheck = await userAllowCheck(userId)
      if (!allowCheck) {
        throw new Error(
          `Uživatel ${displayName} nemá povoleno být přidán do partie.`
        )
      }
    }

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
  revalidatePath(`/dashboard/games/${playSession.board_game_id}`)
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

  const isCreator = playSession.created_by_user_id === session.user.id
  const isAdmin = false

  if (
    !canDeletePlaySession({
      isAdmin,
      isCreator,
    })
  ) {
    throw new Error('Nemáš oprávnění smazat tuto partii')
  }

  await deletePlaySession(sessionId)

  revalidatePath('/dashboard/sessions')
  redirect(`/dashboard/sessions`)
}

export async function leaveSessionAction(sessionId: number, userId: string) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  // if (session.user.id !== userId) throw new Error('Opustit skupinu může pouze sám účastník.')

  const playSession = await db
    .selectFrom('play_session')
    .where('id', '=', sessionId)
    .select('created_by_user_id')
    .executeTakeFirst()

  if (!playSession) throw new Error('Daná partie neexistuje.')

  const isSelf = session.user.id === userId
  const isParticipant = !!(await db
    .selectFrom('play_session_participant')
    .where('play_session_id', '=', sessionId)
    .where('user_id', '=', userId)
    .select('user_id')
    .executeTakeFirst())

  if (
    !canLeavePlaySession({
      isSelf,
      isParticipant,
    })
  ) {
    throw new Error('Nemáš oprávnění opustit tuto partii')
  }

  await leavePlaySession(sessionId, userId)

  revalidatePath('/dashboard/sessions')
  redirect(`/dashboard/sessions`)
}