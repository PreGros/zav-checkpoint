'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { searchUsers } from '@/lib/users-search'
import { searchLocalGames } from '@/lib/local-games-search'
import { createPlaySession, updatePlaySession, type ParticipantInput } from '@/lib/play-sessions'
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
  redirect(`/dashboard/games/${boardGameId}`)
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

  await updatePlaySession({
    sessionId,
    playedAt: new Date(data.playedAt),
    durationMinutes: data.durationMinutes,
    notes: data.notes,
    participants: data.participants,
    expansionIds: data.expansionIds,
  })

  revalidatePath('/dashboard/sessions')
  revalidatePath(`/dashboard/games/${boardGameId}`)
  redirect(`/dashboard/games/${boardGameId}`)
}