import { db } from '@/db'
import { SessionFormPage } from '../_components/session-form-page'
import { notFound } from 'next/navigation'

export default async function NewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ gameId?: string }>
}) {
  const { gameId } = await searchParams

  let playedGame

  if (gameId) {
    playedGame = await db
      .selectFrom('board_game')
      .where('id', '=', Number(gameId))
      .select(['id', 'title'])
      .executeTakeFirst()

    if (!playedGame) notFound()
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-neutral-10">
        Nová partie
      </h1>

      {playedGame ? (
        <SessionFormPage mode="create" initialGame={playedGame} />
      ) : (
        <SessionFormPage mode="create"/>
      )}
    </div>
  )
}