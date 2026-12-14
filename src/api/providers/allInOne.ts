import { endpoint } from '../endpoints.ts'
import { fetchJson } from '../http.ts'
import { isRecord, pick, toQuote } from './parse.ts'
import type { QuoteProvider } from './types.ts'

export const allInOne: QuoteProvider = {
  id: 'allinoneapi',
  supports: (filter) => filter.type === 'random',
  async getQuote(_filter, signal) {
    const body = await fetchJson(endpoint('allinoneapi', 'random'), signal)
    const raw = Array.isArray(body) && body.length ? pick(body) : null
    const data = isRecord(raw) ? raw : {}
    return toQuote(data.text, data.author, data.category)
  },
}
