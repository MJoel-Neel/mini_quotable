import type { Quote, QuoteFilter } from '../../types.ts'
import { ApiError } from '../errors.ts'
import { pick } from './parse.ts'
import type { QuoteProvider } from './types.ts'

/** Quotes shipped with the app, loaded only when needed. */
export async function loadReserve(): Promise<Quote[]> {
  const module = await import('../../data/reserve.json')
  return module.default
}

export function matches(quote: Quote, filter: QuoteFilter): boolean {
  if (filter.type === 'random') return true
  const value = filter.value.toLowerCase()
  if (filter.type === 'author') return quote.author.toLowerCase() === value
  return quote.tags.some((tag) => tag.toLowerCase() === value)
}

export const reserve: QuoteProvider = {
  id: 'reserve',
  supports: () => true,
  async getQuote(filter) {
    const found = (await loadReserve()).filter((quote) => matches(quote, filter))
    if (!found.length) throw new ApiError('no_match', 'No quote matches this filter')
    return pick(found)
  },
}
