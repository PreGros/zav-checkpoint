export const COLLECTION_STATUSES = [
  'own',
  'sold',
  'preordered',
  'wishlist',
  'want_to_sell',
  'want_to_buy',
] as const

export type CollectionStatus = (typeof COLLECTION_STATUSES)[number]

export const COLLECTION_STATUS_LABELS: Record<CollectionStatus, string> = {
  own: 'Vlastním',
  sold: 'Prodáno',
  preordered: 'Předobjednáno',
  wishlist: 'Přeji si',
  want_to_sell: 'Chci prodat',
  want_to_buy: 'Chci koupit',
}