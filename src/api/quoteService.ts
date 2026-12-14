import type { QuoteFilter, SourceId, SourcedQuote } from '../types.ts'
import { ApiError, type ApiErrorKind } from './errors.ts'
import { allInOne } from './providers/allInOne.ts'
import { dummyJson } from './providers/dummyJson.ts'
import { quoteSlate } from './providers/quoteSlate.ts'
import { reserve } from './providers/reserve.ts'
import type { QuoteProvider } from './providers/types.ts'

/** How long a failing source is left alone before being tried again. */
export const COOLDOWN_MS = 60_000
export const RATE_LIMIT_COOLDOWN_MS = 15 * 60_000

export interface Failure {
  source: SourceId
  kind: ApiErrorKind
}

interface ServiceOptions {
  providers: QuoteProvider[]
  now?: () => number
  onFailure?: (failure: Failure) => void
}

export function createQuoteService({ providers, now = Date.now, onFailure }: ServiceOptions) {
  const pausedUntil = new Map<SourceId, number>()

  return {
    /** Give every source another chance, e.g. when the network comes back. */
    reset: () => pausedUntil.clear(),

    /** Always starts again from the preferred source; never remembers "the current one". */
    async getQuote(filter: QuoteFilter, signal?: AbortSignal): Promise<SourcedQuote> {
      let lastError: ApiError | undefined

      for (const provider of providers) {
        if (!provider.supports(filter)) continue
        if ((pausedUntil.get(provider.id) ?? 0) > now()) continue

        try {
          const quote = await provider.getQuote(filter, signal)
          return { ...quote, source: provider.id }
        } catch (error) {
          if (signal?.aborted) throw error
          lastError = error instanceof ApiError ? error : new ApiError('bad_data', 'Unexpected source error')
          // "Nothing matches" says something about the filter, not about the source's health.
          if (lastError.kind !== 'no_match') {
            const delay = lastError.kind === 'rate_limit' ? RATE_LIMIT_COOLDOWN_MS : COOLDOWN_MS
            pausedUntil.set(provider.id, now() + delay)
            onFailure?.({ source: provider.id, kind: lastError.kind })
          }
        }
      }

      throw lastError ?? new ApiError('network', 'No source is available')
    },
  }
}

/** Preferred order. The offline reserve comes last and needs no network. */
export const defaultProviders: QuoteProvider[] = [quoteSlate, dummyJson, allInOne, reserve]
