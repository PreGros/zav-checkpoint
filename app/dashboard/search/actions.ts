'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { searchGames } from '@/lib/bgg'
import { addGameToCollection } from '@/lib/collection'

export async function searchBggAction(query: string) {
  if (!query.trim()) return []
  return searchGames(query)
}

export async function addGameAction(bggId: number) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  await addGameToCollection(bggId, session.user.id)
  revalidatePath('/dashboard/collection')
}