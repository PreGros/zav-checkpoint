import type { Generated, ColumnType } from 'kysely'

export interface Database {
  board_game: BoardGameTable
}

export interface BoardGameTable {
  id: Generated<number>
  title: string
  year_published: number | null
  created_at: Generated<ColumnType<Date, string | undefined, never>>
}