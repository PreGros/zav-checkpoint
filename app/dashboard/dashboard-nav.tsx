'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut } from '@/lib/auth-client'

const navLinks = [
  { href: '/dashboard/collection', label: 'Kolekce' },
  { href: '/dashboard/sessions', label: 'Herní historie' },
  { href: '/dashboard/search', label: 'Vyhledat hru' },
  { href: '/dashboard/profile', label: 'Profil' },
]

export function DashboardNav({
  userName,
  role,
}: {
  userName: string
  role: string | null
}) {
  const router = useRouter()
  const pathname = usePathname()

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  return (
    <header className="border-b border-neutral-variant-80 bg-neutral-99">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <span className="font-display text-xl font-semibold text-neutral-10">
          Zav Checkpoint
        </span>

        <nav className="flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isActive
                    ? 'rounded-full bg-secondary-container px-4 py-2 text-sm font-medium text-neutral-10'
                    : 'rounded-full px-4 py-2 text-sm font-medium text-neutral-40 hover:bg-neutral-90'
                }
              >
                {link.label}
              </Link>
            )
          })}
          {role === 'admin' && (
            <Link
              href="/admin"
              className="rounded-full px-4 py-2 text-sm font-medium text-tertiary hover:bg-tertiary-container/40"
            >
              Admin panel
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <span className="text-sm text-neutral-40">{userName}</span>
          <button
            onClick={handleSignOut}
            className="rounded-full border border-neutral-variant-80 px-4 py-2 text-sm font-medium text-neutral-20 hover:bg-neutral-90"
          >
            Odhlásit se
          </button>
        </div>
      </div>
    </header>
  )
}