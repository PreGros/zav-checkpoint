'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { searchGames } from '@/lib/bgg'
import { addGameToCollection, ensureGameImported } from '@/lib/collection'
import { CollectionStatus } from '@/lib/collection-status'

export async function searchBggAction(query: string) {
  if (!query.trim()) return []
  return searchGames(query)
}

export async function addGameAction(bggId: number, status: CollectionStatus) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  await addGameToCollection(bggId, session.user.id, status)
  revalidatePath('/dashboard/collection')
}

export async function openGameDetailAction(bggId: number) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  const gameId = await ensureGameImported(bggId)
  redirect(`/dashboard/games/${gameId}`)
}