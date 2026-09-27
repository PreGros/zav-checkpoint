'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
} from '@/components/ui/card'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import {
  COLLECTION_STATUSES,
  COLLECTION_STATUS_LABELS,
  COLLECTION_STATUS_COLORS,
  type CollectionStatus,
} from '@/lib/collection-status'

import {
  setCollectionStatusAction,
  removeFromCollectionAction,
} from '../games/[id]/actions'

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

  const handleStatusChange = (
    newStatus: CollectionStatus
  ) => {
    startTransition(async () => {
      await setCollectionStatusAction(id, newStatus)
    })
  }

  const handleRemove = () => {
    startTransition(async () => {
      await removeFromCollectionAction(id)
    })
  }

  const statusColors =
    COLLECTION_STATUS_COLORS[status]

  return (
    <Card className="group relative overflow-hidden rounded-xl p-0 transition-shadow hover:shadow-md">
  <AlertDialog>
    <AlertDialogTrigger
      render={
        <Button
          variant="secondary"
          size="icon"
          disabled={isPending}
          className="absolute right-2 top-2 z-10 size-8 opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
          aria-label="Odebrat z kolekce"
        />
      }
    >
      <Trash2 className="size-4" />
    </AlertDialogTrigger>

    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>
          Odebrat hru z kolekce?
        </AlertDialogTitle>

        <AlertDialogDescription>
          Opravdu chceš odebrat „{title}“ ze své kolekce?
        </AlertDialogDescription>
      </AlertDialogHeader>

      <AlertDialogFooter>
        <AlertDialogCancel>
          Zrušit
        </AlertDialogCancel>

        <AlertDialogAction
          onClick={handleRemove}
          variant="destructive"
        >
          Odebrat
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>

  <Link
    href={`/dashboard/games/${id}`}
    className="block"
  >
    <div className="aspect-square bg-neutral-90">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-neutral-40">
          Bez obrázku
        </div>
      )}
    </div>
  </Link>

  <div className="flex items-center justify-between gap-3 p-3">
    <span className="text-sm text-neutral-40">
      {yearPublished ?? '—'}
    </span>

    <Select
      value={status}
      onValueChange={(value) =>
        handleStatusChange(value as CollectionStatus)
      }
      disabled={isPending}
    >
      <SelectTrigger
        className={`
          h-9 w-auto min-w-[120px] rounded-full px-3 text-xs font-medium
          ${COLLECTION_STATUS_COLORS[status].bg}
          ${COLLECTION_STATUS_COLORS[status].text}
          ${COLLECTION_STATUS_COLORS[status].border}
        `}
      >
        {COLLECTION_STATUS_LABELS[status]}
      </SelectTrigger>

      <SelectContent>
        {COLLECTION_STATUSES.map((collectionStatus) => (
          <SelectItem
            key={collectionStatus}
            value={collectionStatus}
          >
            {COLLECTION_STATUS_LABELS[collectionStatus]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
</Card>
  )
}