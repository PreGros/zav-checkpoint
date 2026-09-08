'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { updateExpansionOwnership, updateAccessoryOwnership } from '@/lib/ownership'
import { updateIntegrationOwnership } from '@/lib/ownership'

export async function saveExpansionOwnershipAction(
  gameId: number,
  add: number[],
  remove: number[]
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  await updateExpansionOwnership(session.user.id, add, remove)
  revalidatePath(`/dashboard/games/${gameId}`)
}

export async function saveAccessoryOwnershipAction(
  gameId: number,
  add: number[],
  remove: number[]
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  await updateAccessoryOwnership(session.user.id, add, remove)
  revalidatePath(`/dashboard/games/${gameId}`)
}

export async function saveIntegrationOwnershipAction(
  gameId: number,
  add: number[],
  remove: number[]
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  await updateIntegrationOwnership(session.user.id, add, remove)
  revalidatePath(`/dashboard/games/${gameId}`)
  revalidatePath('/dashboard/collection')
}