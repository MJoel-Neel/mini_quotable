import { createContext } from 'react'
import type { QuoteFilter, SourcedQuote } from '../types.ts'

export interface QuoteContextValue {
  quote: SourcedQuote | null
  history: SourcedQuote[]
  favorites: SourcedQuote[]
  filter: QuoteFilter
  isLoading: boolean
  error: string | null
  /** Changes every time the displayed quote is renewed: restarts the countdown. */
  revision: number
  canGoBack: boolean
  canGoForward: boolean
  isFavorite: boolean
  newQuote: () => void
  previous: () => void
  forward: () => void
  setFilter: (filter: QuoteFilter) => void
  show: (quote: SourcedQuote) => void
  toggleFavorite: (quote: SourcedQuote) => void
  clearHistory: () => void
}

export const QuoteContext = createContext<QuoteContextValue | null>(null)
