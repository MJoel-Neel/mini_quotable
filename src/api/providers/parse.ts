import type { Quote } from '../../types.ts'
import { ApiError } from '../errors.ts'

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function pick<T>(items: readonly T[], random = Math.random): T {
  return items[Math.floor(random() * items.length)]
}

/** Build a Quote from untrusted fields, or fail so that another source is tried. */
export function toQuote(content: unknown, author: unknown, tags: unknown): Quote {
  if (typeof content !== 'string' || !content.trim()) {
    throw new ApiError('bad_data', 'The source sent no quote')
  }
  return {
    content: content.trim(),
    author: typeof author === 'string' && author.trim() ? author.trim() : 'Unknown',
    tags: Array.isArray(tags) ? [...new Set(tags.filter((t): t is string => typeof t === 'string' && t !== ''))] : [],
  }
}
