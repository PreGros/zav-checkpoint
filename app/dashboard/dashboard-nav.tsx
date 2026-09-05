'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signOut } from '@/lib/auth-client'

export function DashboardNav({
  userName,
  role,
}: {
  userName: string
  role: string | null
}) {
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  return (
    <nav>
      <div>
        <Link href="/dashboard/search">Vyhledat hru</Link>
        <Link href="/dashboard/collection">Kolekce</Link>
        <Link href="/dashboard/sessions">Herní historie</Link>
        <Link href="/dashboard/profile">Profil</Link>
        {role === 'admin' && <Link href="/admin">Admin panel</Link>}
      </div>
      <div>
        <span>{userName}</span>
        <button onClick={handleSignOut}>Odhlásit se</button>
      </div>
    </nav>
  )
}