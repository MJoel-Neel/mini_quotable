import AxeBuilder from '@axe-core/playwright'
import { expect, quoteText, test } from './fixtures.ts'

const newQuote = { name: 'New quote', exact: true }

test.describe('quotes and sources', () => {
  test('shows one quote with a single request at load', async ({ page, mock }) => {
    await page.goto('/')
    await expect(quoteText(page)).toHaveText(/Slate quote/)
    await expect(page.locator('figcaption')).toHaveText('Ada Lovelace')
    expect(mock.requests).toHaveLength(1)
  })

  test('falls back with the right author, then returns to the preferred source', async ({ page, mock }) => {
    await page.clock.install()
    mock.down.add('quoteslate')
    await page.goto('/')
    await expect(page.locator('figcaption')).toHaveText('Grace Hopper')

    mock.down.clear()
    await page.clock.fastForward('01:05')
    await expect(quoteText(page)).toHaveText(/Slate quote/)
  })

  test('relays through the proxy when the direct call is blocked', async ({ page, mock }) => {
    mock.down.add('quoteslate')
    await page.route('**/api/proxy*', (route) =>
      route.fulfill({ json: [{ quote: 'Relayed quote', author: 'Ada Lovelace', tags: [] }] }),
    )
    await page.goto('/')
    await expect(quoteText(page)).toHaveText('Relayed quote')
    await expect(page.locator('.source')).toHaveText('From QuoteSlate')
  })

  test('uses the built-in reserve when every source is down', async ({ page, mock }) => {
    for (const host of ['quoteslate', 'dummyjson', 'allinoneapi']) mock.down.add(host)
    await page.goto('/')
    await expect(page.getByText('From the built-in reserve')).toBeVisible()
    await expect(quoteText(page)).not.toBeEmpty()
  })
})

test.describe('filters', () => {
  test('a filter can be chosen by keyboard and removed', async ({ page, mock }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'By tag' }).press('Enter')
    await page.getByRole('button', { name: '#wisdom' }).press('Enter')
    await expect.poll(() => mock.requests.at(-1)).toContain('tags=wisdom')

    await page.getByRole('button', { name: 'Remove filter' }).click()
    await expect.poll(() => mock.requests.at(-1)).not.toContain('tags=')
    await expect(page.getByRole('button', { name: 'By tag' })).toBeVisible()
  })

  test('the long author list is searchable', async ({ page, mock }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'By author' }).click()
    await expect(page.getByText('1010 results')).toBeVisible()
    await expect(page.getByRole('searchbox')).toBeFocused()
    await page.getByRole('searchbox').fill('0999')
    await page.getByRole('button', { name: 'Author 0999' }).click()
    await expect.poll(() => mock.requests.at(-1)).toContain('authors=Author+0999')
  })

  test('a tag without online source comes from the reserve', async ({ page, mock }) => {
    await page.goto('/')
    await expect(quoteText(page)).toHaveText(/Slate/)
    mock.down.add('quoteslate')
    await page.getByRole('list').getByRole('button', { name: 'wisdom' }).click()
    await expect(page.getByText('From the built-in reserve')).toBeVisible()
    await expect(page.locator('.tags')).toContainText('wisdom')
  })
})

test.describe('history, saving, sharing', () => {
  test('goes back and forward through history', async ({ page }) => {
    await page.goto('/')
    const first = await quoteText(page).innerText()
    await page.getByRole('button', newQuote).click()
    await expect(quoteText(page)).not.toHaveText(first)
    await page.getByRole('button', { name: 'Previous quote' }).click()
    await expect(quoteText(page)).toHaveText(first)
    await page.getByRole('button', { name: 'Next quote in history' }).click()
    await expect(quoteText(page)).not.toHaveText(first)
  })

  test('saves a quote, keeps it after reload, removes it', async ({ page }) => {
    await page.goto('/')
    const first = await quoteText(page).innerText()
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.reload()
    await page.getByRole('button', { name: 'Your quotes' }).click()
    const sheet = page.getByRole('dialog')
    await expect(sheet.getByText(first)).toBeVisible()
    await sheet.getByRole('button', { name: /Remove the quote/ }).click()
    await expect(sheet.getByText('Nothing saved yet')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(sheet).toBeHidden()
  })

  test('copies the quote with its author, also with the keyboard', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/')
    const first = await quoteText(page).innerText()
    await page.keyboard.press('c')
    await expect(page.getByText('Quote copied')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`“${first}” — Ada Lovelace`)
  })

  test('shares through the system sheet when there is one', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.share = async (data) => void Object.assign(window, { shared: data })
    })
    await page.goto('/')
    await expect(quoteText(page)).toHaveText(/Slate/)
    await page.getByRole('button', { name: 'Share' }).click()
    await expect.poll(() => page.evaluate(() => (window as { shared?: ShareData }).shared?.text)).toContain('Ada Lovelace')
  })

  test('downloads the quote as an image', async ({ page }) => {
    await page.goto('/')
    await expect(quoteText(page)).toHaveText(/Slate/)
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Image' }).click()
    const sheet = page.getByRole('dialog')
    await expect(sheet.getByRole('img', { name: /Preview/ })).toBeVisible()
    await sheet.getByText('Sage').click()
    await sheet.getByRole('button', { name: 'Download image' }).click()
    const file = await download
    expect(file.suggestedFilename()).toBe('miniquotable.png')
    await file.saveAs('test-results/quote-card.png')
  })
})

test.describe('automatic refresh', () => {
  test('restarts after a manual request and can be paused', async ({ page, mock }) => {
    await page.clock.install()
    await page.goto('/')
    await expect(quoteText(page)).toHaveText(/Slate/)

    await page.clock.runFor(45_000)
    await page.getByRole('button', newQuote).click()
    await expect(page.getByRole('button', newQuote)).toBeEnabled()
    await page.clock.runFor(30_000)
    expect(mock.requests).toHaveLength(2)
    await page.clock.runFor(31_000)
    await expect.poll(() => mock.requests.length).toBe(3)

    await page.getByRole('button', { name: 'Pause' }).click()
    await page.clock.runFor(180_000)
    expect(mock.requests).toHaveLength(3)
  })

  test('the chosen interval is remembered', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('New quote every').selectOption('0')
    await page.reload()
    await expect(page.getByLabel('New quote every')).toHaveValue('0')
  })
})

test.describe('robustness, accessibility, SEO', () => {
  test('works with storage blocked', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('denied', 'SecurityError')
        },
      }),
    )
    await page.goto('/')
    await expect(quoteText(page)).toHaveText(/Slate/)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible()
  })

  for (const theme of ['Frost blue', 'Slate', 'Sage', 'Sand', 'Navy night', 'Graphite', 'High contrast']) {
    test(`has no detectable accessibility violation: ${theme}`, async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Colours' }).click()
      await page.getByRole('dialog').getByText(theme, { exact: true }).click()
      await expect(page.getByRole('radio', { name: theme })).toBeChecked()
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await page.keyboard.press('Escape')
      await expect(quoteText(page)).toHaveText(/Slate/)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

      await page.getByRole('button', { name: 'By author' }).click()
      await expect(page.getByText('1010 results')).toBeVisible()
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    })
  }

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      await expect(quoteText(page)).toHaveText(/Slate/)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.getByRole('button', { name: 'Your quotes' }).click()
      const box = await page.getByRole('dialog').boundingBox()
      expect(box!.width).toBeLessThanOrEqual(width)
    })
  }

  test('fits at 320px with wide fallback fonts and larger text', async ({ page }) => {
    await page.route(/\.woff2?$/, (route) => route.abort())
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/')
    await expect(quoteText(page)).toHaveText(/Slate/)
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--font-ui', 'monospace')
      document.documentElement.style.fontSize = '20px'
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test('keeps the chosen colour after a reload', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Colours' }).click()
    await page.getByRole('dialog').getByText('Sand', { exact: true }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sable')
  })

  test('serves metadata and icons, and redirects unknown addresses', async ({ page, request }) => {
    await page.goto('/unknown/page')
    await expect(page).toHaveURL('/')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /quote/)
    for (const file of ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'og.png', 'robots.txt', 'manifest.webmanifest', 'sw.js', 'third-party-licenses.txt']) {
      expect((await request.get(`/${file}`)).status(), file).toBe(200)
    }
  })

  test('opens offline once installed', async ({ page, context, mock }) => {
    await page.goto('/')
    await page.evaluate(() => navigator.serviceWorker.ready)
    await page.reload()
    await expect(quoteText(page)).toHaveText(/Slate/)
    await context.setOffline(true)
    for (const host of ['quoteslate', 'dummyjson', 'allinoneapi']) mock.down.add(host)
    await page.reload()
    await expect(page.getByText('From the built-in reserve')).toBeVisible()
  })
})
