/**
 * Optional same-origin relay (Vercel function). Server-to-server calls are not subject to CORS.
 * Only the addresses listed below can be reached: this is deliberately not a generic proxy.
 */
const UPSTREAMS: Record<string, string> = {
  'quoteslate:random': 'https://quoteslate.vercel.app/api/quotes/random',
  'quoteslate:authors': 'https://quoteslate.vercel.app/api/authors',
  'quoteslate:tags': 'https://quoteslate.vercel.app/api/tags',
  'dummyjson:random': 'https://dummyjson.com/quotes/random',
  'allinoneapi:random': 'https://allinoneapi.vercel.app/quotes',
}

/** Seconds a response stays in the CDN, so visitors do not all spend the same upstream quota. */
const CACHE_SECONDS: Record<string, number> = {
  'quoteslate:random': 120,
  'quoteslate:authors': 86_400,
  'quoteslate:tags': 86_400,
  'dummyjson:random': 0,
  'allinoneapi:random': 3600,
}

const reply = (body: string, status: number, cache = 'no-store') =>
  new Response(body, { status, headers: { 'content-type': 'application/json', 'cache-control': cache } })

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url)
  const key = `${searchParams.get('provider')}:${searchParams.get('resource')}`
  if (!Object.hasOwn(UPSTREAMS, key)) return reply('{"error":"Unknown source"}', 400)

  const url = new URL(UPSTREAMS[key])
  if (key === 'quoteslate:random') {
    for (const name of ['tags', 'authors']) {
      const value = searchParams.get(name)
      if (value) url.searchParams.set(name, value.slice(0, 100))
    }
    // A batch of 50: one upstream call serves many visitors.
    url.searchParams.set('count', '50')
  }

  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!upstream.ok) return reply('{"error":"Source error"}', upstream.status)
    const seconds = CACHE_SECONDS[key]
    return reply(await upstream.text(), 200, seconds ? `public, max-age=0, s-maxage=${seconds}` : 'no-store')
  } catch {
    return reply('{"error":"Source unreachable"}', 502)
  }
}
