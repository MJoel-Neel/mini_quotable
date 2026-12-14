import type { Failure } from '../api/quoteService.ts'

/** Optional: set VITE_ERROR_ENDPOINT to receive source failures. No personal data is sent. */
export function reportFailure(failure: Failure): void {
  const target = import.meta.env.VITE_ERROR_ENDPOINT
  console.warn(`Quote source "${failure.source}" failed (${failure.kind})`)
  if (target) navigator.sendBeacon?.(target, JSON.stringify({ ...failure, at: new Date().toISOString() }))
}
