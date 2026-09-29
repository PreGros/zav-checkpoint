import { auth } from '@/auth'
import { db } from '@/db'
import { headers } from 'next/headers'
import { ProfileForm } from './profile-form'
import { SessionInviteSettings } from './session-invite-settings'

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) return null

  const inviteSettings = await db
    .selectFrom('user_settings')
    .where('user_id', '=', session.user.id)
    .select('session_invite_mode')
    .executeTakeFirstOrThrow()

  const whitelist = await db
    .selectFrom('session_invite_whitelist as w')
    .innerJoin('user as u', 'u.id', 'w.target_user_id')
    .where('w.user_id', '=', session.user.id)
    .select([
      'u.id',
      'u.name',
      'u.email',
    ])
    .execute()

  const blacklist = await db
    .selectFrom('session_invite_blacklist as b')
    .innerJoin('user as u', 'u.id', 'b.target_user_id')
    .where('b.user_id', '=', session.user.id)
    .select([
      'u.id',
      'u.name',
      'u.email',
    ])
    .execute()

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-neutral-10">
          Úprava osobních údajů a nastavení profilu
        </h1>
      </div>

      <div className="space-y-4">
        <section className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-6">
          <div className="mb-6">
            <h2 className="font-display text-xl font-semibold text-neutral-10">
              Osobní údaje
            </h2>

            <p className="mt-1 text-sm text-neutral-40">
              Základní informace spojené s tvým účtem.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-neutral-40">
                Jméno
              </p>

              <p className="mt-1 text-neutral-10">
                {session.user.name}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-neutral-40">
                Email
              </p>

              <p className="mt-1 text-neutral-10">
                {session.user.email}
              </p>
            </div>
          </div>
        </section>

        <ProfileForm
          isPublic={session.user.isPublic ?? false}
        />

        <SessionInviteSettings
          initialMode={inviteSettings.session_invite_mode}
          initialWhitelist={whitelist}
          initialBlacklist={blacklist}
        />
      </div>
    </div>
  )
}