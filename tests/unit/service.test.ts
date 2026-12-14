import { describe, expect, it, vi } from 'vitest'
import { ApiError, type ApiErrorKind } from '../../src/api/errors.ts'
import type { QuoteProvider } from '../../src/api/providers/types.ts'
import { COOLDOWN_MS, createQuoteService, RATE_LIMIT_COOLDOWN_MS } from '../../src/api/quoteService.ts'
import type { SourceId } from '../../src/types.ts'

function fake(id: SourceId, failWith: { kind?: ApiErrorKind } = {}, supportsFilters = true) {
  const getQuote = vi.fn(async () => {
    if (failWith.kind) throw new ApiError(failWith.kind, 'boom')
    return { content: id, author: 'A', tags: [] }
  })
  const provider: QuoteProvider = { id, getQuote, supports: (f) => supportsFilters || f.type === 'random' }
  return { provider, getQuote, failWith }
}

const random = { type: 'random' } as const
const tag = { type: 'tag', value: 'life' } as const

describe('quote service', () => {
  it('falls back, rests the failing source, then returns to it', async () => {
    let time = 0
    const first = fake('quoteslate', { kind: 'network' })
    const second = fake('dummyjson')
    const service = createQuoteService({ providers: [first.provider, second.provider], now: () => time })

    expect((await service.getQuote(random)).source).toBe('dummyjson')
    await service.getQuote(random)
    expect(first.getQuote).toHaveBeenCalledTimes(1)

    first.failWith.kind = undefined
    time = COOLDOWN_MS + 1
    expect((await service.getQuote(random)).source).toBe('quoteslate')
  })

  it('waits longer after a rate limit', async () => {
    let time = 0
    const first = fake('quoteslate', { kind: 'rate_limit' })
    const service = createQuoteService({ providers: [first.provider, fake('reserve').provider], now: () => time })
    await service.getQuote(random)
    time = RATE_LIMIT_COOLDOWN_MS - 1
    await service.getQuote(random)
    expect(first.getQuote).toHaveBeenCalledTimes(1)
  })

  it('does not blame a source for a filter without result', async () => {
    const first = fake('quoteslate', { kind: 'no_match' })
    const onFailure = vi.fn()
    const service = createQuoteService({ providers: [first.provider, fake('reserve').provider], onFailure })
    await service.getQuote(tag)
    await service.getQuote(tag)
    expect(first.getQuote).toHaveBeenCalledTimes(2)
    expect(onFailure).not.toHaveBeenCalled()
  })

  it('only asks sources that understand the filter', async () => {
    const randomOnly = fake('dummyjson', {}, false)
    const service = createQuoteService({ providers: [randomOnly.provider, fake('reserve').provider] })
    expect((await service.getQuote(tag)).source).toBe('reserve')
    expect(randomOnly.getQuote).not.toHaveBeenCalled()
  })

  it('reports the failure when nothing can answer, and reset() retries at once', async () => {
    const only = fake('quoteslate', { kind: 'server' })
    const service = createQuoteService({ providers: [only.provider] })
    await expect(service.getQuote(random)).rejects.toMatchObject({ kind: 'server' })
    service.reset()
    only.failWith.kind = undefined
    await expect(service.getQuote(random)).resolves.toMatchObject({ source: 'quoteslate' })
  })
})
