'use client'

import { useState, useTransition } from 'react'
import { Switch } from '@/components/ui/switch'
import { toggleCollectionVisibility } from './actions'

export function ProfileForm({
  isPublic,
}: {
  isPublic: boolean
}) {
  const [checked, setChecked] = useState(isPublic)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleChange = (value: boolean) => {
    const previousValue = checked

    setChecked(value)
    setError(null)

    startTransition(async () => {
      try {
        await toggleCollectionVisibility(value)
      } catch {
        setChecked(previousValue)
        setError('Nastavení se nepodařilo uložit.')
      }
    })
  }

  return (
    <section className="rounded-xl border border-neutral-variant-80 bg-neutral-99 p-6">
      <div className="flex items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-neutral-10">
            Veřejná kolekce
          </h2>

          <p className="mt-1 max-w-xl text-sm text-neutral-40">
            Pokud tuto možnost zapneš, ostatní uživatelé budou moci
            zobrazit tvoji kolekci deskových her.
          </p>
        </div>

        <Switch
          checked={checked}
          onCheckedChange={handleChange}
          disabled={isPending}
          aria-label="Zveřejnit kolekci"
        />
      </div>

      <div className="mt-4 border-t border-neutral-variant-90 pt-4">
        <p className="text-sm text-neutral-40">
          Stav:{' '}
          <span className="font-medium text-neutral-20">
            {checked
              ? 'Kolekce je veřejná'
              : 'Kolekce je soukromá'}
          </span>
        </p>

        {isPending && (
          <p className="mt-1 text-sm text-neutral-40">
            Ukládám změnu…
          </p>
        )}

        {error && (
          <p className="mt-1 text-sm text-error">
            {error}
          </p>
        )}
      </div>
    </section>
  )
}