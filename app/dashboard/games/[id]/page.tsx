import { db } from '@/db'
import { auth } from '@/auth'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { formatBggDescription } from '@/lib/format-description'
import { OwnershipSection, type OwnershipItem } from './ownership-section'
import { saveExpansionOwnershipAction, saveAccessoryOwnershipAction, saveIntegrationOwnershipAction } from './actions'
import { CollectionControl } from './collection-control'
import { setCollectionStatusAction, removeFromCollectionAction } from './actions'
import type { CollectionStatus } from '@/lib/collection-status'
import { DetailTabs } from './detail-tabs'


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
          join.onRef('user_owned_expansion.expansion_id', '=', 'expansion.id').on('user_owned_expansion.user_id', '=', session.user.id)
        )
        .where('base_game_id', '=', gameId)
        .select(['expansion.id', 'expansion.name', 'expansion.is_enriched', 'expansion.thumbnail_url', 'user_owned_expansion.id as ownership_id'])
        .execute(),

      db.selectFrom('accessory')
        .leftJoin('user_owned_accessory', (join) =>
          join.onRef('user_owned_accessory.accessory_id', '=', 'accessory.id').on('user_owned_accessory.user_id', '=', session.user.id)
        )
        .where('base_game_id', '=', gameId)
        .select(['accessory.id', 'accessory.name', 'accessory.is_enriched', 'accessory.thumbnail_url', 'user_owned_accessory.id as ownership_id'])
        .execute(),

      db.selectFrom('board_game_integration')
        .innerJoin('board_game as integrated_game', 'integrated_game.id', 'board_game_integration.integrated_game_id')
        .leftJoin('user_collection', (join) =>
          join.onRef('user_collection.board_game_id', '=', 'integrated_game.id').on('user_collection.user_id', '=', session.user.id)
        )
        .where('board_game_integration.board_game_id', '=', gameId)
        .select(['integrated_game.id', 'integrated_game.title', 'integrated_game.is_enriched', 'integrated_game.thumbnail_url', 'user_collection.id as ownership_id'])
        .execute(),
    ])

  const pendingCount = [...expansions, ...accessories, ...integrations].filter((x) => !x.is_enriched).length

  const collectionEntry = await db
  .selectFrom('user_collection')
  .where('user_id', '=', session.user.id)
  .where('board_game_id', '=', gameId)
  .select('status')
  .executeTakeFirst()

  return (
    <div className="space-y-8">
      {/* Hero header */}
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-neutral-90 sm:w-56">
          {game.image_url && (
            <img src={game.image_url} alt={game.title} className="h-full w-full object-cover" />
          )}
        </div>

        <div className="flex-1">
          <h1 className="font-display text-4xl font-semibold text-neutral-10">{game.title}</h1>

          <div className="mt-3 flex flex-wrap gap-4 text-sm text-neutral-40">
            {game.year_published && <span>{game.year_published}</span>}
            {game.min_players && game.max_players && (
              <span>{game.min_players}–{game.max_players} hráčů</span>
            )}
            {game.playing_time_minutes && <span>{game.playing_time_minutes} min</span>}
            {game.bgg_rating && (
              <span className="rounded-full bg-tertiary-container px-2.5 py-0.5 font-medium text-tertiary-on">
                ★ {game.bgg_rating.toFixed(1)}
              </span>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href={`/dashboard/sessions/new?gameId=${game.id}`}
            className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-on shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Zaznamenat partii
          </Link>

          <CollectionControl
            gameId={game.id}
            currentStatus={(collectionEntry?.status as CollectionStatus) ?? null}
            onSetStatus={setCollectionStatusAction}
            onRemove={removeFromCollectionAction}
          />
        </div>
        </div>
      </div>

      {pendingCount > 0 && (
        <div className="rounded-lg bg-tertiary-container px-4 py-3 text-sm text-tertiary-on">
          ⏳ Doplňujeme ještě data o {pendingCount} souvisejících položkách — obnov stránku za chvíli.
        </div>
      )}

      <DetailTabs
        tabs={[
          {
            id: 'overview',
            label: 'Přehled',
            content: (
              <div className="space-y-4">
                {game.description && (
                  <div className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-5">
                    <div
                      className="prose-sm whitespace-pre-line text-neutral-20"
                      dangerouslySetInnerHTML={{ __html: formatBggDescription(game.description) }}
                    />
                  </div>
                )}
                <ChipGroup label="Kategorie" items={categories} />
                <ChipGroup label="Mechaniky" items={mechanics} />
                <ChipGroup label="Designéři" items={designers} />
                <ChipGroup label="Vydavatelé" items={publishers} />
                <ChipGroup label="Artisti" items={artists} />
              </div>
            ),
          },
          {
            id: 'expansions',
            label: 'Expanze a doplňky',
            content: (
              <div className="space-y-4">
                <OwnershipSection
                  title="Expanze"
                  items={expansions.map((e) => ({ id: e.id, name: e.name, isEnriched: e.is_enriched, thumbnail_url: e.thumbnail_url, isOwned: !!e.ownership_id }))}
                  gameId={game.id}
                  onSave={saveExpansionOwnershipAction}
                />
                <OwnershipSection
                  title="Doplňky"
                  items={accessories.map((a) => ({ id: a.id, name: a.name, isEnriched: a.is_enriched, thumbnail_url: a.thumbnail_url, isOwned: !!a.ownership_id }))}
                  gameId={game.id}
                  onSave={saveAccessoryOwnershipAction}
                />
                <OwnershipSection
                  title="Integrace"
                  items={integrations.map((i) => ({ id: i.id, name: i.title, isEnriched: i.is_enriched, thumbnail_url: i.thumbnail_url, isOwned: !!i.ownership_id }))}
                  gameId={game.id}
                  onSave={saveIntegrationOwnershipAction}
                />
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}

function ChipGroup({ label, items }: { label: string; items: { id: number; name: string }[] }) {
  if (items.length === 0) return null

  return (
    <div>
      <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-40">{label}</h2>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item.id}
            className="rounded-full border border-neutral-variant-80 bg-neutral-90 px-3 py-1 text-sm text-neutral-20"
          >
            {item.name}
          </span>
        ))}
      </div>
    </div>
  )
}