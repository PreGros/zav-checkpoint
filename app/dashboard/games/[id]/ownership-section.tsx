'use client'

import { useState, useTransition } from 'react'
import placeholderImage from "@/placeholder.png";


export interface OwnershipItem {
  id: number
  name: string
  isEnriched: boolean
  thumbnail_url: string | null
  isOwned: boolean
}

export function OwnershipSection({
  title,
  items,
  gameId,
  onSave,
}: {
  title: string
  items: OwnershipItem[]
  gameId: number
  onSave: (gameId: number, add: number[], remove: number[]) => Promise<void>
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [checkedIds, setCheckedIds] = useState<Set<number>>(
    () => new Set(items.filter((i) => i.isOwned).map((i) => i.id))
  )
  const [isPending, startTransition] = useTransition()

  if (items.length === 0) return null

  const ownedCount = items.filter((i) => i.isOwned).length

  const toggleChecked = (id: number) => {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleOpen = () => setIsOpen((prev) => !prev)

  const handleHeaderKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggleOpen()
    }
  }

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
  }

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation()

    const originalOwnedIds = new Set(items.filter((i) => i.isOwned).map((i) => i.id))
    const add = [...checkedIds].filter((id) => !originalOwnedIds.has(id))
    const remove = [...originalOwnedIds].filter((id) => !checkedIds.has(id))

    startTransition(async () => {
      await onSave(gameId, add, remove)
      setIsEditing(false)
    })
  }

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCheckedIds(new Set(items.filter((i) => i.isOwned).map((i) => i.id)))
    setIsEditing(false)
  }

  return (
    <div className="rounded-xl border border-neutral-variant-80 bg-neutral-99">
      <div
        onClick={toggleOpen}
        onKeyDown={handleHeaderKeyDown}
        role="button"
        tabIndex={0}
        className="flex w-full cursor-pointer items-center justify-between p-5 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-semibold text-neutral-10">{title}</span>
          <span className="rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-medium text-neutral-10">
            vlastníš {ownedCount} z {items.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isOpen &&
            (isEditing ? (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  disabled={isPending}
                  className="rounded-full border border-neutral-variant-80 px-3 py-2 text-sm text-neutral-20 hover:bg-neutral-90"
                >
                  Zrušit
                </button>
                <button
                  onClick={handleSave}
                  disabled={isPending}
                  className="rounded-full bg-primary px-3 py-2 text-sm font-medium text-primary-on hover:opacity-90"
                >
                  {isPending ? 'Ukládám...' : 'Uložit změny'}
                </button>
              </div>
            ) : (
              <button
                onClick={handleEditClick}
                className="rounded-full border border-neutral-variant-80 px-3 py-2 text-sm text-neutral-20 hover:bg-neutral-90"
              >
                Upravit
              </button>
            ))}
          <span
            className="text-neutral-40 transition-transform duration-300"
            style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            ▾
          </span>
        </div>
      </div>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="border-t border-neutral-variant-90 px-5 pb-5 pt-3">
            <ul className="divide-y divide-neutral-variant-90">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
  {isEditing && (
    <input
      type="checkbox"
      checked={checkedIds.has(item.id)}
      onChange={() => toggleChecked(item.id)}
      className="h-4 w-4 rounded border-neutral-variant-80 accent-primary"
    />
  )}

  <div className="flex flex-1 items-center gap-3">
    <img
      src={item.thumbnail_url ?? placeholderImage.src}
      alt={item.name}
      className="h-10 w-10 shrink-0 object-contain"
    />

    <span className="text-neutral-20">
      {item.name}
      {!item.isEnriched && (
        <span className="ml-2 text-neutral-60">⏳</span>
      )}
    </span>
  </div>

  {!isEditing && item.isOwned && (
    <span className="rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-medium text-neutral-10">
      ✓ vlastním
    </span>
  )}
</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}