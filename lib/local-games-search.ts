import { db } from '@/db'

export async function searchLocalGames(query: string) {
  if (!query.trim()) return []

  return db
    .selectFrom('board_game')
    .where('title', 'ilike', `%${query}%`)
    .select(['id', 'title', 'year_published', 'thumbnail_url'])
    .orderBy('title')
    .limit(20)
    .execute()
}