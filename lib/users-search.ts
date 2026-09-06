import { db } from '@/db'

export async function searchUsers(query: string, excludeUserId: string) {
  if (!query.trim()) return []

  return db
    .selectFrom('user')
    .where((eb) =>
      eb.or([
        eb('name', 'ilike', `%${query}%`),
        eb('email', 'ilike', `%${query}%`),
      ])
    )
    .where('id', '!=', excludeUserId)
    .select(['id', 'name', 'email'])
    .limit(10)
    .execute()
}