'use client'

import { useState, useTransition } from 'react'
import { COLLECTION_STATUSES, COLLECTION_STATUS_LABELS, type CollectionStatus } from '@/lib/collection-status'
import { COLLECTION_STATUS_COLORS } from '@/lib/collection-status'

export function CollectionControl({
  gameId,
  currentStatus,
  onSetStatus,
  onRemove,
}: {
  gameId: number
  currentStatus: CollectionStatus | null
  onSetStatus: (gameId: number, status: CollectionStatus) => Promise<void>
  onRemove: (gameId: number) => Promise<void>
}) {
  const [isPending, startTransition] = useTransition()

  const handleStatusChange = (status: CollectionStatus) => {
    startTransition(async () => {
      await onSetStatus(gameId, status)
    })
  }

  const handleRemove = () => {
    startTransition(async () => {
      await onRemove(gameId)
    })
  }

  if (!currentStatus) {
    return (
      <button
        onClick={() => handleStatusChange('own')}
        disabled={isPending}
        className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-on hover:opacity-90"
      >
        {isPending ? 'Přidávám...' : '+ Přidat do kolekce'}
      </button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentStatus}
        onChange={(e) => handleStatusChange(e.target.value as CollectionStatus)}
        disabled={isPending}
        className={`rounded-full border px-4 py-2 text-sm font-medium
          ${COLLECTION_STATUS_COLORS[currentStatus].bg}
          ${COLLECTION_STATUS_COLORS[currentStatus].text}
          ${COLLECTION_STATUS_COLORS[currentStatus].border}
        `}
      >
        {COLLECTION_STATUSES.map((status) => (
          <option key={status} value={status}>
            {COLLECTION_STATUS_LABELS[status]}
          </option>
        ))}
      </select>
      <button
        onClick={handleRemove}
        disabled={isPending}
        className="rounded-full border border-error px-4 py-2 text-sm font-medium text-error hover:bg-error-container"
      >
        Odebrat z kolekce
      </button>
    </div>
  )
}