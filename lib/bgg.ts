import { XMLParser } from 'fast-xml-parser'

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  isArray: (name) => ['link', 'name'].includes(name),
})

const BGG_BASE_URL = 'https://boardgamegeek.com/xmlapi2'

async function bggFetch(path: string): Promise<string> {
  const token = process.env.BGG_API_TOKEN

  const response = await fetch(`${BGG_BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

  if (!response.ok) {
    throw new Error(`BGG API vrátilo status ${response.status}`)
  }

  return response.text()
}

export interface BggLink {
  type: string
  id: number
  value: string
}

export interface BggGameDetail {
  bggId: number
  itemType: string
  title: string
  yearPublished: number | null
  description: string | null
  imageUrl: string | null
  thumbnailUrl: string | null
  minPlayers: number | null
  maxPlayers: number | null
  playingTimeMinutes: number | null
  minAge: number | null
  bggRating: number | null
  links: BggLink[]
}

export interface BggSearchResult {
  bggId: number
  name: string
  yearPublished: number | null
}

export async function searchGames(query: string): Promise<BggSearchResult[]> {
  const xml = await bggFetch(
    `/search?query=${encodeURIComponent(query)}&type=boardgame`
  )
  const parsed = parser.parse(xml)

  const rawItems = parsed.items?.item
  if (!rawItems) return []

  const itemArray = Array.isArray(rawItems) ? rawItems : [rawItems]

  return itemArray.map((item: any) => ({
    bggId: Number(item.id),
    name: Array.isArray(item.name) ? item.name[0]?.value : item.name?.value,
    yearPublished: item.yearpublished?.value
      ? Number(item.yearpublished.value)
      : null,
  }))
}

const RATE_LIMIT_MS = 5000
let lastRequestAt = 0

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function rateLimitedFetch(path: string): Promise<string> {
  const elapsed = Date.now() - lastRequestAt
  if (elapsed < RATE_LIMIT_MS) {
    await sleep(RATE_LIMIT_MS - elapsed)
  }
  lastRequestAt = Date.now()
  return bggFetch(path)
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }
  return chunks
}

function parseItem(item: any): BggGameDetail {
  const names = item.name ?? []
  const primaryName =
    names.find((n: any) => n.type === 'primary')?.value ?? names[0]?.value

  const rawLinks = item.link ?? []
  const links: BggLink[] = rawLinks.map((link: any) => ({
    type: link.type,
    id: Number(link.id),
    value: link.value,
  }))

  return {
    bggId: Number(item.id),
    itemType: item.type,
    title: primaryName,
    yearPublished: item.yearpublished?.value ? Number(item.yearpublished.value) : null,
    description: item.description ?? null,
    imageUrl: item.image ?? null,
    thumbnailUrl: item.thumbnail ?? null,
    minPlayers: item.minplayers?.value ? Number(item.minplayers.value) : null,
    maxPlayers: item.maxplayers?.value ? Number(item.maxplayers.value) : null,
    playingTimeMinutes: item.playingtime?.value ? Number(item.playingtime.value) : null,
    minAge: item.minage?.value ? Number(item.minage.value) : null,
    bggRating: item.statistics?.ratings?.average?.value
      ? Number(item.statistics.ratings.average.value)
      : null,
    links,
  }
}

export async function fetchThings(bggIds: number[]): Promise<BggGameDetail[]> {
  const results: BggGameDetail[] = []

  for (const idsChunk of chunk(bggIds, 20)) {
    const xml = await rateLimitedFetch(`/thing?id=${idsChunk.join(',')}&stats=1`)
    const parsed = parser.parse(xml)

    const rawItems = parsed.items?.item
    const itemArray = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : []

    for (const item of itemArray) {
      results.push(parseItem(item))
    }
  }

  return results
}

export async function fetchGameDetail(bggId: number): Promise<BggGameDetail> {
  const [game] = await fetchThings([bggId])
  if (!game) throw new Error(`BGG hra s id ${bggId} nebyla nalezena`)
  return game
}