export type Resource = 'random' | 'authors' | 'tags'
export type UpstreamId = 'quoteslate' | 'dummyjson' | 'allinoneapi'

const DIRECT: Record<UpstreamId, Partial<Record<Resource, string>>> = {
  quoteslate: {
    random: 'https://quoteslate.vercel.app/api/quotes/random',
    authors: 'https://quoteslate.vercel.app/api/authors',
    tags: 'https://quoteslate.vercel.app/api/tags',
  },
  dummyjson: { random: 'https://dummyjson.com/quotes/random' },
  allinoneapi: { random: 'https://allinoneapi.vercel.app/quotes' },
}

/** Set VITE_API_PROXY=true to always go through api/proxy.ts, without trying a direct call first. */
export const forceProxy = import.meta.env?.VITE_API_PROXY === 'true'

export function endpoint(
  provider: UpstreamId,
  resource: Resource,
  params: Record<string, string> = {},
  proxied = forceProxy,
): string {
  const query = new URLSearchParams(proxied ? { provider, resource, ...params } : params).toString()
  const base = proxied ? '/api/proxy' : DIRECT[provider][resource]
  if (!base) throw new Error(`${provider} has no "${resource}" endpoint`)
  return query ? `${base}?${query}` : base
}
