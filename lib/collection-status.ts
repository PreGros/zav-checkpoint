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

export const COLLECTION_STATUS_COLORS: Record<
  CollectionStatus,
  { border: string; bg: string; text: string }
> = {
  own: {
  border: 'border-[#2F6F52]',
  text: 'text-[#2F6F52]',
  bg: 'bg-[#E8F2ED]',
},

preordered: {
  border: 'border-[#3B6FA0]',
  text: 'text-[#3B6FA0]',
  bg: 'bg-[#EAF1F7]',
},

wishlist: {
  border: 'border-[#7A4F8C]',
  text: 'text-[#7A4F8C]',
  bg: 'bg-[#F1EAF4]',
},

want_to_buy: {
  border: 'border-[#C98A1D]',
  text: 'text-[#C98A1D]',
  bg: 'bg-[#FBF3DF]',
},

want_to_sell: {
  border: 'border-[#C1521F]',
  text: 'text-[#C1521F]',
  bg: 'bg-[#F9EAE3]',
},

sold: {
  border: 'border-[#5C6570]',
  text: 'text-[#5C6570]',
  bg: 'bg-[#ECEEF0]',
},
}