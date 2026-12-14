import { useEffect, useState } from 'react'
import { getCatalog, type Catalog, type CatalogKind } from '../api/catalog.ts'
import { useQuote } from '../hooks/useQuote.ts'
import { Sheet } from './Sheet.tsx'

const VISIBLE = 120

export function PickerSheet({ kind, onClose }: { kind: CatalogKind; onClose: () => void }) {
  const { setFilter } = useQuote()
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getCatalog(kind, controller.signal).then(setCatalog, () => {
      if (!controller.signal.aborted) setCatalog({ items: [], offline: true })
    })
    return () => controller.abort()
  }, [kind])

  const needle = query.trim().toLowerCase()
  const found = catalog?.items.filter((item) => item.toLowerCase().includes(needle)) ?? []

  return (
    <Sheet title={kind === 'tag' ? 'Choose a tag' : 'Choose an author'} onClose={onClose}>
      <input
        className="search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={kind === 'tag' ? 'Search tags' : 'Search authors'}
        aria-label={kind === 'tag' ? 'Search tags' : 'Search authors'}
        data-autofocus
      />
      <p className="hint" role="status">
        {!catalog ? 'Loading…' : `${found.length} ${found.length === 1 ? 'result' : 'results'}`}
        {catalog?.offline && '. Online list unavailable, showing the built-in one.'}
        {found.length > VISIBLE && `. First ${VISIBLE} shown, type to narrow down.`}
      </p>
      <ul className={kind === 'tag' ? 'choices choices-tags' : 'choices'}>
        {found.slice(0, VISIBLE).map((item) => (
          <li key={item}>
            <button
              type="button"
              onClick={() => {
                setFilter({ type: kind, value: item })
                onClose()
              }}
            >
              {kind === 'tag' ? `#${item}` : item}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
