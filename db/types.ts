import type { ColumnType, Generated } from 'kysely'

type CreatedAt = Generated<
  ColumnType<Date, string | Date | undefined, never>
>

type UpdatedAt = Generated<
  ColumnType<Date, string | Date | undefined, string | Date>
>

type NullableTimestamp = ColumnType<
  Date | null,
  string | Date | null | undefined,
  string | Date | null
>

export type ThingType =
  | 'boardgame'
  | 'boardgameexpansion'
  | 'boardgameaccessory'

export type ThingRelationType =
  | 'expansion'
  | 'accessory'
  | 'reimplementation'
  | 'integration'

export type CollectionStatus =
  | 'own'
  | 'sold'
  | 'preordered'
  | 'wishlist'
  | 'want_to_sell'
  | 'want_to_buy'

export type SessionInviteMode =
  | 'all'
  | 'whitelist'
  | 'blacklist'
  | 'none'

export interface Database {
  thing: ThingTable

  category: CategoryTable
  mechanic: MechanicTable
  family: FamilyTable
  designer: DesignerTable
  publisher: PublisherTable
  artist: ArtistTable

  thing_category: ThingCategoryTable
  thing_mechanic: ThingMechanicTable
  thing_family: ThingFamilyTable
  thing_designer: ThingDesignerTable
  thing_publisher: ThingPublisherTable
  thing_artist: ThingArtistTable

  thing_relation: ThingRelationTable
  thing_name: ThingNameTable
  thing_statistics: ThingStatisticsTable
  thing_rank: ThingRankTable
  thing_poll: ThingPollTable
  thing_poll_result: ThingPollResultTable

  user_collection: UserCollectionTable

  play_session: PlaySessionTable
  play_session_participant: PlaySessionParticipantTable
  play_session_expansion: PlaySessionExpansionTable

  session_invite_whitelist: SessionInviteWhitelistTable
  session_invite_blacklist: SessionInviteBlacklistTable

  user_settings: UserSettingsTable
  user: UserTable
}

// -----------------------------------------------------------------------------
// Thing
// -----------------------------------------------------------------------------

export interface ThingTable {
  id: Generated<number>

  bgg_id: number
  type: ThingType

  primary_name: string
  description: string | null
  thumbnail_url: string | null
  image_url: string | null
  year_published: number | null

  min_players: number | null
  max_players: number | null
  playing_time: number | null
  min_play_time: number | null
  max_play_time: number | null
  min_age: number | null

  is_enriched: Generated<boolean>

  created_at: CreatedAt
  updated_at: UpdatedAt
  bgg_fetched_at: NullableTimestamp
}

// -----------------------------------------------------------------------------
// Taxonomy
// -----------------------------------------------------------------------------

export interface CategoryTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: CreatedAt
}

export interface MechanicTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: CreatedAt
}

export interface FamilyTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: CreatedAt
}

export interface DesignerTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: CreatedAt
}

export interface PublisherTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: CreatedAt
}

export interface ArtistTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: CreatedAt
}

// -----------------------------------------------------------------------------
// Taxonomy links
// -----------------------------------------------------------------------------

export interface ThingCategoryTable {
  thing_id: number
  category_id: number
  created_at: CreatedAt
}

export interface ThingMechanicTable {
  thing_id: number
  mechanic_id: number
  created_at: CreatedAt
}

export interface ThingFamilyTable {
  thing_id: number
  family_id: number
  created_at: CreatedAt
}

export interface ThingDesignerTable {
  thing_id: number
  designer_id: number
  created_at: CreatedAt
}

export interface ThingPublisherTable {
  thing_id: number
  publisher_id: number
  created_at: CreatedAt
}

export interface ThingArtistTable {
  thing_id: number
  artist_id: number
  created_at: CreatedAt
}

// -----------------------------------------------------------------------------
// Thing relations
// -----------------------------------------------------------------------------

export interface ThingRelationTable {
  source_thing_id: number
  target_thing_id: number
  type: ThingRelationType
  created_at: CreatedAt
}

// -----------------------------------------------------------------------------
// Alternative names
// -----------------------------------------------------------------------------

export interface ThingNameTable {
  id: Generated<number>
  thing_id: number
  name: string
  sort_index: number | null
  created_at: CreatedAt
}

// -----------------------------------------------------------------------------
// Statistics
// -----------------------------------------------------------------------------

export interface ThingStatisticsTable {
  thing_id: number

  users_rated: number | null
  average: string | null
  bayes_average: string | null
  stddev: string | null
  median: string | null

  owned: number | null
  trading: number | null
  wanting: number | null
  wishing: number | null

  num_comments: number | null
  num_weights: number | null
  average_weight: string | null

  updated_at: UpdatedAt
}

// -----------------------------------------------------------------------------
// Ranks
// -----------------------------------------------------------------------------

export interface ThingRankTable {
  id: Generated<number>
  thing_id: number

  bgg_rank_id: number
  type: string
  name: string
  friendly_name: string

  rank_value: number | null
  bayes_average: string | null

  updated_at: UpdatedAt
}

// -----------------------------------------------------------------------------
// Polls
// -----------------------------------------------------------------------------

export interface ThingPollTable {
  id: Generated<number>
  thing_id: number

  name: string
  title: string
  total_votes: number

  updated_at: UpdatedAt
}

export interface ThingPollResultTable {
  id: Generated<number>
  poll_id: number

  group_key: string | null
  level: number | null
  value: string
  num_votes: number
}

// -----------------------------------------------------------------------------
// User collection
// -----------------------------------------------------------------------------

export interface UserCollectionTable {
  id: Generated<number>
  user_id: string
  thing_id: number

  status: Generated<CollectionStatus>

  added_at: CreatedAt
}

// -----------------------------------------------------------------------------
// Play sessions
// -----------------------------------------------------------------------------

export interface PlaySessionTable {
  id: Generated<number>

  thing_id: number
  created_by_user_id: string

  played_at: ColumnType<Date, string | Date, string | Date>
  duration_minutes: number | null
  notes: string | null

  created_at: CreatedAt
}

export interface PlaySessionParticipantTable {
  id: Generated<number>

  play_session_id: number
  user_id: string | null

  display_name: string
  score: number | null
  is_winner: Generated<boolean>
}

export interface PlaySessionExpansionTable {
  play_session_id: number
  thing_id: number
}

// -----------------------------------------------------------------------------
// Session invitation settings
// -----------------------------------------------------------------------------

export interface SessionInviteWhitelistTable {
  user_id: string
  target_user_id: string
  created_at: CreatedAt
}

export interface SessionInviteBlacklistTable {
  user_id: string
  target_user_id: string
  created_at: CreatedAt
}

export interface UserSettingsTable {
  user_id: string
  session_invite_mode: Generated<SessionInviteMode>
  created_at: CreatedAt
}

// -----------------------------------------------------------------------------
// Better Auth
// -----------------------------------------------------------------------------

export interface UserTable {
  id: string
  name: string
  email: string
  role: string | null
  isPublic: Generated<boolean>
}