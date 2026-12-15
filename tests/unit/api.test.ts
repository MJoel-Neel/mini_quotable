import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../../api/proxy.ts'
import { endpoint } from '../../src/api/endpoints.ts'
import { fetchJson } from '../../src/api/http.ts'
import { dummyJson } from '../../src/api/providers/dummyJson.ts'
import { toQuote } from '../../src/api/providers/parse.ts'
import { quoteSlate } from '../../src/api/providers/quoteSlate.ts'
import { matches, reserve } from '../../src/api/providers/reserve.ts'
import { fetchSource } from '../../src/api/source.ts'

const stubFetch = (impl: (url: string, init?: RequestInit) => Promise<Response>) => {
  const mock = vi.fn((input: unknown, init?: RequestInit) => impl(String(input), init))
  vi.stubGlobal('fetch', mock)
  return mock
}
const json = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status })
afterEach(() => vi.unstubAllGlobals())

describe('http', () => {
  it.each([
    [429, 'rate_limit'],
    [404, 'no_match'],
    [400, 'no_match'],
    [503, 'server'],
  ])('classifies status %i as %s', async (status, kind) => {
    stubFetch(json({}, status))
    await expect(fetchJson('https://x.test')).rejects.toMatchObject({ kind })
  })

  it('gives up after the time limit', async () => {
    stubFetch(
      (_url, init) =>
        new Promise((_, reject) => init!.signal!.addEventListener('abort', () => reject(new Error('aborted')))),
    )
    await expect(fetchJson('https://x.test', undefined, 10)).rejects.toMatchObject({ kind: 'timeout' })
  })
})

describe('providers', () => {
  it('reads the DummyJSON author', async () => {
    stubFetch(json({ quote: 'Hi', author: 'Grace' }))
    await expect(dummyJson.getQuote({ type: 'random' })).resolves.toMatchObject({ author: 'Grace' })
  })

  it('accepts the batch of quotes sent by the proxy', async () => {
    stubFetch(json([{ quote: 'One of many', author: 'B', tags: ['life'] }]))
    await expect(quoteSlate.getQuote({ type: 'random' })).resolves.toMatchObject({ content: 'One of many' })
  })

  it('rejects an empty quote so another source is tried', () => {
    expect(() => toQuote('  ', 'a', [])).toThrow()
  })

  it('encodes filter values', () => {
    expect(endpoint('quoteslate', 'random', { authors: 'A & B #1' }, false)).toContain('authors=A+%26+B+%231')
    expect(endpoint('quoteslate', 'random', { tags: 'life' }, true)).toBe(
      '/api/proxy?provider=quoteslate&resource=random&tags=life',
    )
  })

  it('filters the reserve by tag and author', async () => {
    const quote = await reserve.getQuote({ type: 'tag', value: 'Wisdom' })
    expect(matches(quote, { type: 'tag', value: 'wisdom' })).toBe(true)
    await expect(reserve.getQuote({ type: 'author', value: 'Nobody At All' })).rejects.toMatchObject({
      kind: 'no_match',
    })
  })
})

describe('CORS fallback', () => {
  const blockedDirect = (relay: () => Promise<Response>) =>
    stubFetch((url) => (url.startsWith('https://') ? Promise.reject(new TypeError('Failed to fetch')) : relay()))

  it('goes through the proxy when the browser cannot reach the source', async () => {
    const mock = blockedDirect(json({ quote: 'Relayed' }))
    await expect(fetchSource('quoteslate', 'random', {}, undefined, false)).resolves.toEqual({ quote: 'Relayed' })
    expect(String(mock.mock.calls[1][0])).toBe('/api/proxy?provider=quoteslate&resource=random')
  })

  it('keeps the original error where no proxy is deployed', async () => {
    blockedDirect(async () => new Response('Not found', { status: 404 }))
    await expect(fetchSource('quoteslate', 'random', {}, undefined, false)).rejects.toMatchObject({ kind: 'network' })
  })

  it('does not call the proxy when the source did answer', async () => {
    const mock = stubFetch(json({}, 429))
    await expect(fetchSource('quoteslate', 'random', {}, undefined, false)).rejects.toMatchObject({ kind: 'rate_limit' })
    expect(mock).toHaveBeenCalledTimes(1)
  })
})

describe('proxy', () => {
  const call = (query: string) => GET(new Request(`https://app.test/api/proxy?${query}`))

  it('refuses anything outside the allow-list', async () => {
    const mock = stubFetch(json({}))
    for (const query of ['provider=evil&resource=random', 'provider=constructor&resource=x', 'url=https://evil.test']) {
      expect((await call(query)).status).toBe(400)
    }
    expect(mock).not.toHaveBeenCalled()
  })

  it('forwards only known parameters, asks for a batch and caches it', async () => {
    const mock = stubFetch(json([{ quote: 'a' }]))
    const response = await call('provider=quoteslate&resource=random&tags=life&count=1&evil=1')
    expect(String(mock.mock.calls[0][0])).toBe('https://quoteslate.vercel.app/api/quotes/random?tags=life&count=50')
    expect(response.headers.get('cache-control')).toContain('s-maxage=120')
  })

  it('passes upstream errors through without caching them', async () => {
    stubFetch(json({}, 429))
    const response = await call('provider=quoteslate&resource=random')
    expect(response.status).toBe(429)
    expect(response.headers.get('cache-control')).toBe('no-store')
  })
})
