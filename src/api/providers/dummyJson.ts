import { endpoint } from '../endpoints.ts'
import { fetchJson } from '../http.ts'
import { isRecord, toQuote } from './parse.ts'
import type { QuoteProvider } from './types.ts'

export const dummyJson: QuoteProvider = {
  id: 'dummyjson',
  supports: (filter) => filter.type === 'random',
  async getQuote(_filter, signal) {
    const body = await fetchJson(endpoint('dummyjson', 'random'), signal)
    const data = isRecord(body) ? body : {}
    return toQuote(data.quote, data.author, [])
  },
}
