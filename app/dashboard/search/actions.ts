'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { searchGames } from '@/lib/bgg'
import { ensureGameImported } from '@/lib/collection'

export async function searchBggAction(query: string) {
  if (!query.trim()) return []
  return searchGames(query)
}

export async function openGameDetailAction(bggId: number) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Nejsi přihlášený')

  const gameId = await ensureGameImported(bggId)
  redirect(`/dashboard/games/${gameId}`)
}