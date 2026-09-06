'use client'

import { useState, useTransition } from 'react'
import { toggleCollectionVisibility } from './actions'

export function ProfileForm({ isPublic }: { isPublic: boolean }) {
  const [checked, setChecked] = useState(isPublic)
  const [isPending, startTransition] = useTransition()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.checked
    setChecked(newValue)
    startTransition(async () => {
      await toggleCollectionVisibility(newValue)
    })
  }

  return (
    <label>
      <input
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        disabled={isPending}
      />
      Zveřejnit moji kolekci ostatním
    </label>
  )
}