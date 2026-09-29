import type { ColumnType, Generated } from 'kysely'

export interface Database {
  board_game: BoardGameTable
  category: CategoryTable
  mechanic: MechanicTable
  designer: DesignerTable
  publisher: PublisherTable
  artist: ArtistTable
  board_game_category: BoardGameCategoryTable
  board_game_mechanic: BoardGameMechanicTable
  board_game_designer: BoardGameDesignerTable
  board_game_publisher: BoardGamePublisherTable
  board_game_artist: BoardGameArtistTable
  expansion: ExpansionTable
  accessory: AccessoryTable
  board_game_integration: BoardGameIntegrationTable
  user_collection: UserCollectionTable
  user_owned_expansion: UserOwnedExpansionTable
  user_owned_accessory: UserOwnedAccessoryTable
  play_session: PlaySessionTable
  play_session_participant: PlaySessionParticipantTable
  play_session_expansion: PlaySessionExpansionTable
  session_invite_whitelist: SessionInviteWhitelistTable
  session_invite_blacklist: SessionInviteBlacklistTable
  user_settings: UserSettingsTable
  user: UserTable
}

// --- board_game ---

export interface BoardGameTable {
  id: Generated<number>
  title: string
  year_published: number | null
  bgg_id: number | null
  description: string | null
  image_url: string | null
  thumbnail_url: string | null
  min_players: number | null
  max_players: number | null
  playing_time_minutes: number | null
  min_age: number | null
  bgg_rating: number | null
  created_at: Generated<ColumnType<Date, string | undefined, never>>
  updated_at: Generated<ColumnType<Date, string | undefined, never>>
  is_enriched: boolean
}

// --- taxonomie ---

export interface CategoryTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface MechanicTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface DesignerTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface PublisherTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface ArtistTable {
  id: Generated<number>
  bgg_id: number
  name: string
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

// --- vazební tabulky taxonomií ---

export interface BoardGameCategoryTable {
  board_game_id: number
  category_id: number
}

export interface BoardGameMechanicTable {
  board_game_id: number
  mechanic_id: number
}

export interface BoardGameDesignerTable {
  board_game_id: number
  designer_id: number
}

export interface BoardGamePublisherTable {
  board_game_id: number
  publisher_id: number
}

export interface BoardGameArtistTable {
  board_game_id: number
  artist_id: number
}

// --- expansion, accessory ---

export interface ExpansionTable {
  id: Generated<number>
  bgg_id: number
  base_game_id: number
  name: string
  year_published: number | null
  description: string | null
  image_url: string | null
  thumbnail_url: string | null
  is_enriched: boolean
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface AccessoryTable {
  id: Generated<number>
  bgg_id: number
  base_game_id: number
  name: string
  year_published: number | null
  description: string | null
  image_url: string | null
  thumbnail_url: string | null
  is_enriched: boolean
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

// --- integrace ---

export interface BoardGameIntegrationTable {
  board_game_id: number
  integrated_game_id: number
}

// --- uživatelské vlastnictví ---

export interface UserCollectionTable {
  id: Generated<number>
  user_id: string
  board_game_id: number
  status: Generated<string>
  added_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface UserOwnedExpansionTable {
  id: Generated<number>
  user_id: string
  expansion_id: number
  added_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface UserOwnedAccessoryTable {
  id: Generated<number>
  user_id: string
  accessory_id: number
  added_at: Generated<ColumnType<Date, string | undefined, never>>
}

// --- partie ---

export interface PlaySessionTable {
  id: Generated<number>
  board_game_id: number
  created_by_user_id: string
  played_at: ColumnType<Date, string, string>
  duration_minutes: number | null
  notes: string | null
  created_at: Generated<ColumnType<Date, string | undefined, never>>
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
  expansion_id: number
}

export interface SessionInviteWhitelistTable {
  user_id: string
  target_user_id: string
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface SessionInviteBlacklistTable {
  user_id: string
  target_user_id: string
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

export interface UserSettingsTable {
  user_id: string
  session_invite_mode: Generated<
    'all' | 'whitelist' | 'blacklist' | 'none'
  >
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}

// --- uživatelé ---

// --- Better Auth

export interface UserTable {
  id: string
  name: string
  email: string
  role: string | null
  isPublic: Generated<boolean>
}