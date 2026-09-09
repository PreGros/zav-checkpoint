'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { searchUsers } from '@/lib/users-search'
import { createPlaySession, updatePlaySession, type ParticipantInput } from '@/lib/play-sessions'

export async function searchUsersAction(query: string) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')
  return searchUsers(query, session.user.id)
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

  await createPlaySession({
    boardGameId,
    createdByUserId: session.user.id,
    playedAt: new Date(data.playedAt),
    durationMinutes: data.durationMinutes,
    notes: data.notes,
    participants: data.participants,
    expansionIds: data.expansionIds,
  })

  revalidatePath('/dashboard/sessions')
  redirect(`/dashboard/games/${boardGameId}`)
}

export async function updatePlaySessionAction(
  gameId: number,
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
  redirect(`/dashboard/games/${gameId}`)
}