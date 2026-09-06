'use server'

import { auth } from '@/auth'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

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