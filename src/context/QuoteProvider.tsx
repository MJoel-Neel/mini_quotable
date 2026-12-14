import { useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { ApiError } from '../api/errors.ts'
import { createQuoteService, defaultProviders } from '../api/quoteService.ts'
import { reportFailure } from '../lib/monitoring.ts'
import { isQuoteList, sameQuote } from '../lib/quotes.ts'
import { readJson, writeJson } from '../lib/storage.ts'
import type { QuoteFilter, SourcedQuote } from '../types.ts'
import { QuoteContext } from './quoteContext.ts'

const HISTORY_KEY = 'mini-quotable-history'
const FAVORITES_KEY = 'mini-quotable-favorites'
const HISTORY_LIMIT = 50

const service = createQuoteService({ providers: defaultProviders, onFailure: reportFailure })

function errorMessage(error: unknown, filter: QuoteFilter): string {
  if (error instanceof ApiError && error.kind === 'no_match' && filter.type !== 'random') {
    return `No quote found for “${filter.value}”.`
  }
  return 'No quote could be loaded. Check your connection, then try again.'
}

export function QuoteProvider({ children }: PropsWithChildren) {
  // index is -1 until the first quote of the visit arrives.
  const [timeline, setTimeline] = useState(() => ({
    items: readJson(HISTORY_KEY, [] as SourcedQuote[], isQuoteList),
    index: -1,
  }))
  const [favorites, setFavorites] = useState(() => readJson(FAVORITES_KEY, [] as SourcedQuote[], isQuoteList))
  const [filter, setFilterState] = useState<QuoteFilter>({ type: 'random' })
  const [isLoading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)
  const pending = useRef<AbortController | null>(null)

  /** Ask for a quote; only the answer to the latest request is ever applied. */
  const load = useCallback((wanted: QuoteFilter) => {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller

    const settle = (apply: () => void) => {
      if (controller.signal.aborted) return
      apply()
      setLoading(false)
      setRevision((n) => n + 1)
    }

    service.getQuote(wanted, controller.signal).then(
      (next) =>
        settle(() => {
          setTimeline(({ items }) => {
            const grown = [...items.filter((q) => !sameQuote(q, next)), next].slice(-HISTORY_LIMIT)
            return { items: grown, index: grown.length - 1 }
          })
          setError(null)
        }),
      (caught) => settle(() => setError(errorMessage(caught, wanted))),
    )
  }, [])

  const request = useCallback(
    (wanted: QuoteFilter) => {
      setLoading(true)
      setError(null)
      load(wanted)
    },
    [load],
  )

  useEffect(() => {
    load({ type: 'random' })
    return () => pending.current?.abort()
  }, [load])

  useEffect(() => {
    window.addEventListener('online', service.reset)
    return () => window.removeEventListener('online', service.reset)
  }, [])

  useEffect(() => writeJson(HISTORY_KEY, timeline.items), [timeline.items])
  useEffect(() => writeJson(FAVORITES_KEY, favorites), [favorites])

  const quote = timeline.index >= 0 ? timeline.items[timeline.index] : null

  const move = (step: number) => {
    pending.current?.abort()
    setLoading(false)
    setError(null)
    setTimeline(({ items, index }) => ({ items, index: Math.min(Math.max(index + step, 0), items.length - 1) }))
    setRevision((n) => n + 1)
  }

  const show = (wanted: SourcedQuote) => {
    pending.current?.abort()
    setLoading(false)
    setError(null)
    setTimeline(({ items }) => {
      const grown = [...items.filter((q) => !sameQuote(q, wanted)), wanted].slice(-HISTORY_LIMIT)
      return { items: grown, index: grown.length - 1 }
    })
    setRevision((n) => n + 1)
  }

  return (
    <QuoteContext.Provider
      value={{
        quote,
        history: timeline.items,
        favorites,
        filter,
        isLoading,
        error,
        revision,
        canGoBack: timeline.index > 0,
        canGoForward: timeline.index >= 0 && timeline.index < timeline.items.length - 1,
        isFavorite: quote !== null && favorites.some((f) => sameQuote(f, quote)),
        newQuote: () => request(filter),
        previous: () => move(-1),
        forward: () => move(1),
        setFilter: (next) => {
          setFilterState(next)
          request(next)
        },
        show,
        toggleFavorite: (target) =>
          setFavorites((list) =>
            list.some((f) => sameQuote(f, target)) ? list.filter((f) => !sameQuote(f, target)) : [target, ...list],
          ),
        clearHistory: () =>
          setTimeline(({ items, index }) => (index >= 0 ? { items: [items[index]], index: 0 } : { items: [], index })),
      }}
    >
      {children}
    </QuoteContext.Provider>
  )
}
