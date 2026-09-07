'use client'

import { useSession } from '@/lib/auth-client'

export default function Home() {
  const { data: session, isPending } = useSession()

  if (isPending) return <p>Načítám...</p>

  return (
    <div>
      <h1 className="font-display text-primary text-3xl">Test Deskové Hry! Smajlík g G j J č ď</h1>
      <p>Přihlášený uživatel: {session?.user?.email ?? 'nikdo'}</p>
    </div>
  )
}