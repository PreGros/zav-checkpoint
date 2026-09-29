'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { SessionInviteMode } from '@/lib/profile/types'
import { updateSessionInviteMode, addUserToWhitelist, removeUserFromWhitelist, addUserToBlacklist, removeUserFromBlacklist } from '@/lib/profile/db'

export async function toggleCollectionVisibility(isPublic: boolean) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  await auth.api.updateUser({
    headers: await headers(),
    body: { isPublic },
  })

  revalidatePath('/dashboard/profile')
  revalidatePath('/players')
}

export async function updateSessionInviteModeAction(
  mode: SessionInviteMode
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error('Nejsi přihlášený')
  }

  await updateSessionInviteMode(session.user.id, mode)
}

export async function addUserToWhitelistAction(targetUserId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error('Nejsi přihlášený')
  }

  if (targetUserId === session.user.id) {
    throw new Error('Nemůžeš přidat sám sebe')
  }

  await addUserToWhitelist(session.user.id, targetUserId)
}

export async function removeUserFromWhitelistAction(
  targetUserId: string
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error('Nejsi přihlášený')
  }

  await removeUserFromWhitelist(session.user.id, targetUserId)
}

export async function addUserToBlacklistAction(targetUserId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error('Nejsi přihlášený')
  }

  if (targetUserId === session.user.id) {
    throw new Error('Nemůžeš přidat sám sebe')
  }

  await addUserToBlacklist(session.user.id, targetUserId)
}

export async function removeUserFromBlacklistAction(
  targetUserId: string
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error('Nejsi přihlášený')
  }

  await removeUserFromBlacklist(session.user.id, targetUserId)
}

export async function searchUsers(query: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error('Nejsi přihlášený')
  }

  if (query.trim().length < 2) {
    return []
  }

  return db
    .selectFrom('user')
    .where((eb) =>
      eb.or([
        eb('name', 'ilike', `%${query}%`),
        eb('email', 'ilike', `%${query}%`),
      ])
    )
    .where('id', '!=', session.user.id)
    .select([
      'id',
      'name',
      'email',
    ])
    .limit(10)
    .execute()
}