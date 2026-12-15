import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { wrapLines } from '../../src/lib/quoteImage.ts'
import { isQuoteList } from '../../src/lib/quotes.ts'
import { resolveTheme, THEMES } from '../../src/lib/themes.ts'

describe('helpers', () => {
  it('keeps the choice of people who used the old themes', () => {
    expect(resolveTheme('dracula', false)).toBe('nuit')
    expect(resolveTheme('cupcake', true)).toBe('givre')
    expect(resolveTheme(null, true)).toBe('nuit')
    expect(resolveTheme('sable', false)).toBe('sable')
    expect(resolveTheme('olivier', false)).toBe('sauge')
  })

  it('declares the same colours in the stylesheet and for the image', () => {
    const css = readFileSync('src/index.css', 'utf8')
    for (const theme of THEMES) {
      const block = css.split(`name: '${theme.id}';`)[1].split('}')[0]
      for (const value of [theme.bg, theme.surface, theme.ink, theme.accent]) expect(block).toContain(value)
    }
  })

  it('wraps text for the image card', () => {
    expect(wrapLines('aaa bbb ccc', 7, (s) => s.length)).toEqual(['aaa bbb', 'ccc'])
  })

  it('ignores damaged stored data', () => {
    expect(isQuoteList([{ content: 1 }])).toBe(false)
    expect(isQuoteList('x')).toBe(false)
  })
})
