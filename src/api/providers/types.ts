import type { Quote, QuoteFilter, SourceId } from '../../types.ts'

export interface QuoteProvider {
  id: SourceId
  supports: (filter: QuoteFilter) => boolean
  getQuote: (filter: QuoteFilter, signal?: AbortSignal) => Promise<Quote>
}
