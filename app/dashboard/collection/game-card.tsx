'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  COLLECTION_STATUSES,
  COLLECTION_STATUS_LABELS,
  type CollectionStatus,
} from '@/lib/collection-status'
import { setCollectionStatusAction, removeFromCollectionAction } from '../games/[id]/actions'
import { COLLECTION_STATUS_COLORS } from '@/lib/collection-status'

export function GameCard({
  id,
  title,
  yearPublished,
  imageUrl,
  status,
}: {
  id: number
  title: string
  yearPublished: number | null
  imageUrl: string | null
  status: CollectionStatus
}) {
  const [isPending, startTransition] = useTransition()

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as CollectionStatus
    startTransition(async () => {
      await setCollectionStatusAction(id, newStatus)
    })
  }

  const handleRemove = () => {
    if (!confirm(`Opravdu odebrat „${title}“ z kolekce?`)) return
    startTransition(async () => {
      await removeFromCollectionAction(id)
    })
  }

  return (
    <div className="group relative overflow-hidden rounded-xl border border-neutral-variant-80 bg-neutral-99 transition-shadow hover:shadow-md">
      <button
        onClick={handleRemove}
        disabled={isPending}
        aria-label="Odebrat z kolekce"
        className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-neutral-10/70 text-neutral-99 opacity-0 transition-opacity hover:bg-error group-hover:opacity-100"
      >
        ×
      </button>

      <Link href={`/dashboard/games/${id}`} className="block">
        <div className="aspect-square bg-neutral-90">
          {imageUrl && (
            <img src={imageUrl} alt={title} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="px-3 pt-3">
          <p className="truncate font-medium text-neutral-10 hover:text-primary">{title}</p>
        </div>
      </Link>

      <div className="flex items-center justify-between p-3 pt-1">
        <span className="text-sm text-neutral-40">{yearPublished ?? ''}</span>
        <select
            value={status}
            onChange={handleStatusChange}
            disabled={isPending}
            className={`rounded-full border px-2 py-1 text-xs font-medium
                ${COLLECTION_STATUS_COLORS[status].bg}
                ${COLLECTION_STATUS_COLORS[status].text}
                ${COLLECTION_STATUS_COLORS[status].border}
            `}
        >
        {COLLECTION_STATUSES.map((s) => (
            <option key={s} value={s}>
                {COLLECTION_STATUS_LABELS[s]}
            </option>
        ))}
        </select>
      </div>
    </div>
  )
}