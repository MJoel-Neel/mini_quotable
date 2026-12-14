import { endpoint } from '../endpoints.ts'
import { fetchJson } from '../http.ts'
import { isRecord, pick, toQuote } from './parse.ts'
import type { QuoteProvider } from './types.ts'

export const quoteSlate: QuoteProvider = {
  id: 'quoteslate',
  supports: () => true,
  async getQuote(filter, signal) {
    const params: Record<string, string> = {}
    if (filter.type === 'tag') params.tags = filter.value.toLowerCase()
    if (filter.type === 'author') params.authors = filter.value
    const body = await fetchJson(endpoint('quoteslate', 'random', params), signal)
    // One object from the API, an array of 50 when it goes through our proxy.
    const raw = Array.isArray(body) ? pick(body) : body
    const data = isRecord(raw) ? raw : {}
    return toQuote(data.quote, data.author, data.tags)
  },
}
