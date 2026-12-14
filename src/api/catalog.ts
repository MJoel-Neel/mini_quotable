import { endpoint } from './endpoints.ts'
import { fetchJson } from './http.ts'
import { isRecord } from './providers/parse.ts'
import { loadReserve } from './providers/reserve.ts'

export type CatalogKind = 'tag' | 'author'

export interface Catalog {
  items: string[]
  /** True when the list comes from the quotes shipped with the app. */
  offline: boolean
}

const cache = new Map<CatalogKind, Catalog>()

const sorted = (items: string[]) => [...new Set(items)].sort((a, b) => a.localeCompare(b))

async function online(kind: CatalogKind, signal?: AbortSignal): Promise<string[]> {
  const body = await fetchJson(endpoint('quoteslate', kind === 'tag' ? 'tags' : 'authors'), signal)
  if (kind === 'tag') return Array.isArray(body) ? body.filter((t): t is string => typeof t === 'string') : []
  return isRecord(body) ? Object.keys(body) : []
}

/** Lists are fetched only when a picker is opened, then kept for the visit. */
export async function getCatalog(kind: CatalogKind, signal?: AbortSignal): Promise<Catalog> {
  const cached = cache.get(kind)
  if (cached) return cached

  try {
    const items = await online(kind, signal)
    if (items.length) {
      const catalog = { items: sorted(items), offline: false }
      cache.set(kind, catalog)
      return catalog
    }
  } catch (error) {
    if (signal?.aborted) throw error
  }

  const quotes = await loadReserve()
  return { items: sorted(quotes.flatMap((q) => (kind === 'tag' ? q.tags : [q.author]))), offline: true }
}
