import { auth } from '@/auth'
import { headers } from 'next/headers'
import { ProfileForm } from './profile-form'

export default async function ProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  return (
    <div>
      <h1>Profil</h1>
      <p>Jméno: {session.user.name}</p>
      <p>Email: {session.user.email}</p>
      <ProfileForm isPublic={session.user.isPublic ?? false} />
    </div>
  )
}