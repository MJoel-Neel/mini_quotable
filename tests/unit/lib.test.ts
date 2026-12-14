import { describe, expect, it } from 'vitest'
import { wrapLines } from '../../src/lib/quoteImage.ts'
import { isQuoteList } from '../../src/lib/quotes.ts'
import { resolveTheme } from '../../src/lib/themes.ts'

describe('helpers', () => {
  it('keeps the choice of people who used the old themes', () => {
    expect(resolveTheme('dracula', false)).toBe('nuit')
    expect(resolveTheme('cupcake', true)).toBe('marbre')
    expect(resolveTheme(null, true)).toBe('nuit')
    expect(resolveTheme('tyr', false)).toBe('tyr')
  })

  it('wraps text for the image card', () => {
    expect(wrapLines('aaa bbb ccc', 7, (s) => s.length)).toEqual(['aaa bbb', 'ccc'])
  })

  it('ignores damaged stored data', () => {
    expect(isQuoteList([{ content: 1 }])).toBe(false)
    expect(isQuoteList('x')).toBe(false)
  })
})
