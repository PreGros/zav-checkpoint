'use client'

import { useSession } from '@/lib/auth-client'

export default function Home() {
  const { data: session, isPending } = useSession()

  if (isPending) return <p>Načítám...</p>

  return (
    <div>
      <p>Přihlášený uživatel: {session?.user?.email ?? 'nikdo'}</p>
    </div>
  )
}