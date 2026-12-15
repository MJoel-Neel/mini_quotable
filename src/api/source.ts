import { endpoint, forceProxy, type Resource, type UpstreamId } from './endpoints.ts'
import { ApiError } from './errors.ts'
import { fetchJson } from './http.ts'

/**
 * Ask a source directly; if the browser cannot reach it (CORS refusal looks exactly like that),
 * ask again through our own /api/proxy, which is not subject to CORS.
 * Where no proxy is deployed, the original error is kept and the next source is tried.
 */
export async function fetchSource(
  provider: UpstreamId,
  resource: Resource,
  params: Record<string, string> = {},
  signal?: AbortSignal,
  proxyOnly = forceProxy,
): Promise<unknown> {
  if (proxyOnly) return fetchJson(endpoint(provider, resource, params, true), signal)

  try {
    return await fetchJson(endpoint(provider, resource, params, false), signal)
  } catch (direct) {
    if (!(direct instanceof ApiError) || direct.kind !== 'network') throw direct
    try {
      return await fetchJson(endpoint(provider, resource, params, true), signal)
    } catch (relayed) {
      if (signal?.aborted) throw relayed
      // A meaningful answer relayed by the proxy (limit, no match) is worth keeping.
      if (relayed instanceof ApiError && (relayed.kind === 'rate_limit' || relayed.kind === 'no_match')) {
        const deployed = relayed.status === 429 || relayed.status === 400
        if (deployed) throw relayed
      }
      throw direct
    }
  }
}
