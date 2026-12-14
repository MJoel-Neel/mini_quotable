import type { Quote, SourcedQuote } from '../types.ts'

export const sameQuote = (a: Quote, b: Quote) => a.content === b.content && a.author === b.author

export const formatQuote = (quote: Quote) => `“${quote.content}” — ${quote.author}`

export function isQuoteList(value: unknown): value is SourcedQuote[] {
  return (
    Array.isArray(value) &&
    value.every(
      (q) =>
        typeof q?.content === 'string' &&
        typeof q?.author === 'string' &&
        typeof q?.source === 'string' &&
        Array.isArray(q?.tags),
    )
  )
}
