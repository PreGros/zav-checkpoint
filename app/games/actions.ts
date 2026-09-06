'use server'

import { redirect } from 'next/navigation'
import { searchGames } from '@/lib/bgg'
import { ensureGameImported } from '@/lib/collection'

export async function searchPublicGamesAction(query: string) {
  if (!query.trim()) return []
  return searchGames(query)
}

export async function openGameDetailAction(bggId: number) {
  const gameId = await ensureGameImported(bggId)
  redirect(`/games/${gameId}`)
}