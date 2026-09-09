import { db } from '@/db'
import { auth } from '@/auth'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { SessionFormPage } from '@/app/dashboard/sessions/_components/session-form-page'

export default async function LogSessionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const gameId = Number(id)

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/login')

  const game = await db
    .selectFrom('board_game')
    .where('id', '=', gameId)
    .select(['id', 'title'])
    .executeTakeFirst()

  if (!game) notFound()

  const expansions = await db
    .selectFrom('expansion')
    .innerJoin('user_owned_expansion', (join) =>
      join
        .onRef('user_owned_expansion.expansion_id', '=', 'expansion.id')
        .on('user_owned_expansion.user_id', '=', session.user.id)
    )
    .where('base_game_id', '=', gameId)
    .select(['expansion.id', 'expansion.name'])
    .execute()

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-neutral-10">
        Zaznamenat partii: {game.title}
      </h1>
      <SessionFormPage initialGame={game} initialExpansions={expansions} />
    </div>
  )
}