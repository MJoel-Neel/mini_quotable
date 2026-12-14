import type { Quote } from '../types.ts'
import { formatQuote } from './quotes.ts'

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed'

export async function shareQuote(quote: Quote): Promise<ShareResult> {
  const text = formatQuote(quote)
  if (navigator.share) {
    try {
      await navigator.share({ text, url: window.location.origin })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }
  return (await copyText(text)) ? 'copied' : 'failed'
}
