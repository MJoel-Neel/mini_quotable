import { test as base, expect, type Page } from '@playwright/test'

export interface Mock {
  /** Hosts that must fail: "quoteslate", "dummyjson", "allinoneapi". */
  down: Set<string>
  requests: string[]
}

const authors = Object.fromEntries(Array.from({ length: 1010 }, (_, i) => [`Author ${String(i).padStart(4, '0')}`, 1]))

async function mockSources(page: Page, mock: Mock) {
  // The real services are never called: tests stay fast and repeatable.
  await page.route(/^https:\/\//, async (route) => {
    const url = new URL(route.request().url())
    const host = url.hostname.split('.')[0]
    mock.requests.push(url.hostname + url.pathname + url.search)
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } })
    if (mock.down.has(host)) return route.abort('failed')
    if (url.pathname === '/api/authors') return json(authors)
    if (url.pathname === '/api/tags') return json(['life', 'wisdom'])
    const n = mock.requests.length
    if (host === 'quoteslate') return json({ quote: `Slate quote ${n}`, author: 'Ada Lovelace', tags: ['wisdom', 'life'] })
    if (host === 'dummyjson') return json({ id: 1, quote: `Dummy quote ${n}`, author: 'Grace Hopper' })
    return json([{ text: `Aio quote ${n}`, author: 'Alan Turing', category: ['Motivation'] }])
  })
}

export const test = base.extend<{ mock: Mock; errors: string[] }>({
  mock: [
    async ({ page }, use) => {
      const mock: Mock = { down: new Set(), requests: [] }
      await mockSources(page, mock)
      await use(mock)
    },
    { auto: true },
  ],
  errors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (/Content Security Policy/i.test(message.text())) errors.push(message.text())
      })
      await use(errors)
      expect(errors, 'no script error and no security policy violation').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
export const quoteText = (page: Page) => page.locator('blockquote p')
