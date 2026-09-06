import { db } from '@/db'
import { auth } from '@/auth'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { formatBggDescription } from '@/lib/format-description'
import Link from 'next/link'

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const gameId = Number(id)

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  const game = await db
    .selectFrom('board_game')
    .where('id', '=', gameId)
    .selectAll()
    .executeTakeFirst()

  if (!game) notFound()

  const [categories, mechanics, designers, publishers, artists, expansions, accessories, integrations] =
    await Promise.all([
      db.selectFrom('board_game_category').innerJoin('category', 'category.id', 'board_game_category.category_id').where('board_game_id', '=', gameId).select(['category.id', 'category.name']).execute(),
      db.selectFrom('board_game_mechanic').innerJoin('mechanic', 'mechanic.id', 'board_game_mechanic.mechanic_id').where('board_game_id', '=', gameId).select(['mechanic.id', 'mechanic.name']).execute(),
      db.selectFrom('board_game_designer').innerJoin('designer', 'designer.id', 'board_game_designer.designer_id').where('board_game_id', '=', gameId).select(['designer.id', 'designer.name']).execute(),
      db.selectFrom('board_game_publisher').innerJoin('publisher', 'publisher.id', 'board_game_publisher.publisher_id').where('board_game_id', '=', gameId).select(['publisher.id', 'publisher.name']).execute(),
      db.selectFrom('board_game_artist').innerJoin('artist', 'artist.id', 'board_game_artist.artist_id').where('board_game_id', '=', gameId).select(['artist.id', 'artist.name']).execute(),

      db.selectFrom('expansion')
        .leftJoin('user_owned_expansion', (join) =>
          join
            .onRef('user_owned_expansion.expansion_id', '=', 'expansion.id')
            .on('user_owned_expansion.user_id', '=', session.user.id)
        )
        .where('base_game_id', '=', gameId)
        .select(['expansion.id', 'expansion.name', 'expansion.is_enriched', 'user_owned_expansion.id as ownership_id'])
        .execute(),

      db.selectFrom('accessory')
        .leftJoin('user_owned_accessory', (join) =>
          join
            .onRef('user_owned_accessory.accessory_id', '=', 'accessory.id')
            .on('user_owned_accessory.user_id', '=', session.user.id)
        )
        .where('base_game_id', '=', gameId)
        .select(['accessory.id', 'accessory.name', 'accessory.is_enriched', 'user_owned_accessory.id as ownership_id'])
        .execute(),

      db.selectFrom('board_game_integration')
        .innerJoin('board_game as integrated_game', 'integrated_game.id', 'board_game_integration.integrated_game_id')
        .leftJoin('user_collection', (join) =>
          join
            .onRef('user_collection.board_game_id', '=', 'integrated_game.id')
            .on('user_collection.user_id', '=', session.user.id)
        )
        .where('board_game_integration.board_game_id', '=', gameId)
        .select(['integrated_game.id', 'integrated_game.title', 'integrated_game.is_enriched', 'user_collection.id as ownership_id'])
        .execute(),
    ])

  const pendingCount = [...expansions, ...accessories, ...integrations].filter(
    (x) => !x.is_enriched
  ).length

  return (
    <div>
      <h1>{game.title}</h1>
      {game.year_published && <p>Rok vydání: {game.year_published}</p>}
      <Link href={`/dashboard/games/${game.id}/sessions`}>Zaznamenat partii</Link>
      {game.description && (
        <div dangerouslySetInnerHTML={{ __html: formatBggDescription(game.description) }} />
      )}

      {pendingCount > 0 && (
        <p>
          ⏳ Doplňujeme ještě data o {pendingCount} souvisejících položkách —
          obnov stránku za chvíli pro kompletní přehled.
        </p>
      )}

      <h2>Kategorie</h2>
      <ul>{categories.map((c) => <li key={c.id}>{c.name}</li>)}</ul>

      <h2>Mechaniky</h2>
      <ul>{mechanics.map((m) => <li key={m.id}>{m.name}</li>)}</ul>

      <h2>Designéři</h2>
      <ul>{designers.map((d) => <li key={d.id}>{d.name}</li>)}</ul>

      <h2>Vydavatelé</h2>
      <ul>{publishers.map((p) => <li key={p.id}>{p.name}</li>)}</ul>

      <h2>Artisti</h2>
      <ul>{artists.map((a) => <li key={a.id}>{a.name}</li>)}</ul>

      <h2>Expanze</h2>
      <ul>
        {expansions.map((e) => (
          <li key={e.id}>
            {e.name}
            {!e.is_enriched && ' ⏳'}
            {e.ownership_id ? ' ✅ vlastním' : ''}
          </li>
        ))}
      </ul>

      <h2>Doplňky</h2>
      <ul>
        {accessories.map((a) => (
          <li key={a.id}>
            {a.name}
            {!a.is_enriched && ' ⏳'}
            {a.ownership_id ? ' ✅ vlastním' : ''}
          </li>
        ))}
      </ul>

      <h2>Integrace</h2>
      <ul>
        {integrations.map((i) => (
          <li key={i.id}>
            {i.title}
            {!i.is_enriched && ' ⏳'}
            {i.ownership_id ? ' ✅ vlastním' : ''}
          </li>
        ))}
      </ul>
    </div>
  )
}