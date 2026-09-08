'use client'

import { useState } from 'react'

export interface DetailTab {
  id: string
  label: string
  content: React.ReactNode
}

export function DetailTabs({ tabs }: { tabs: DetailTab[] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id)

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0]

  return (
    <div>
      <div className="overflow-x-auto border-b border-neutral-variant-80">
        <nav className="flex gap-1 whitespace-nowrap">
          {tabs.map((tab) => {
            const isActive = tab.id === activeId
            return (
              <button
                key={tab.id}
                onClick={() => setActiveId(tab.id)}
                className={
                  isActive
                    ? 'shrink-0 border-b-2 border-primary px-3 py-2 text-sm font-medium text-primary'
                    : 'shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-medium text-neutral-40 hover:text-neutral-10'
                }
              >
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="pt-4">{activeTab?.content}</div>
    </div>
  )
}