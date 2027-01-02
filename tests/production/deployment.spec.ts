import { expect, test } from '@playwright/test'
import { readdir } from 'node:fs/promises'
import { artworks } from '../../src/data/artworks'
import { site } from '../../src/data/site'
import { spreads } from '../../src/data/bookLayout'

test('built HTML exposes metadata, favicon and sharing image before JavaScript runs', async ({ page, request }) => {
  const response = await request.get('/?view=bio')
  expect(response.ok()).toBeTruthy()
  const html = await response.text()
  expect(html).toContain('<title>Rachel Jiang | Paintings & sketches</title>')
  expect(html).toContain('property="og:image"')
  expect(html).not.toMatch(/prototype|@vite\/client|\/src\/main\.tsx|localhost|127\.0\.0\.1/)
  await page.goto('/')
  await expect(page).toHaveTitle('Rachel Jiang | Paintings & sketches')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', site.sharing.description)
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  const icon = await request.get('/favicon.svg')
  expect(icon.headers()['content-type']).toContain('image/svg+xml')
  const image = await request.get('/social-preview.jpg')
  expect(image.headers()['content-type']).toContain('image/jpeg')
  expect((await image.body()).readUInt16BE(0)).toBe(0xffd8)
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg')
})

test('browser assets are served at exact-case paths and HEIC camera originals are excluded', async ({ request }) => {
  const walk = async (directory: string): Promise<string[]> => (await Promise.all((await readdir(directory, { withFileTypes: true })).map(async (entry) => entry.isDirectory()
    ? (await walk(`${directory}/${entry.name}`)).map((name) => `${entry.name}/${name}`)
    : [entry.name]))).flat()
  for (const filename of await walk('public')) {
    const response = await request.head(`/${filename.split('/').map(encodeURIComponent).join('/')}`)
    if (/\.hei[cf]$/i.test(filename)) {
      // Vite preview may answer missing paths with its HTML fallback; neither
      // an HTML response nor a 404 exposes the excluded camera file.
      expect(response.status() === 404 || response.headers()['content-type']?.includes('text/html'), filename).toBeTruthy()
      continue
    }
    expect(response.status(), filename).toBe(200)
    expect(response.headers()['content-type'], filename).not.toContain('text/html')
  }
})

test('all 24 gallery images decode from production assets and detail returns preserve filters', async ({ page }) => {
  const failures: string[] = []
  page.on('pageerror', (error) => failures.push(error.message))
  page.on('response', (response) => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`) })
  await page.goto('/?view=all-works')
  await expect(page.locator('[data-index-artwork]')).toHaveCount(artworks.length)
  for (const artwork of artworks) {
    const card = page.locator(`[data-index-artwork="${artwork.id}"]`)
    await card.scrollIntoViewIfNeeded()
    await expect(card.locator('.asset-image')).toHaveAttribute('data-image-state', 'loaded')
    expect(await card.locator('img').evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  const sketchFilter = page.getByRole('group', { name: 'Filter artworks by section' }).getByRole('button', { name: 'Sketches', exact: true })
  await sketchFilter.click()
  await expect(page.locator('[data-index-artwork]')).toHaveCount(artworks.filter((artwork) => artwork.section === 'sketches').length)
  await page.locator('[data-index-artwork="balance"]').click()
  await expect(page.locator('.viewer-image-area .asset-image')).toHaveAttribute('data-image-state', 'loaded')
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1.5')
  await page.keyboard.press('Escape')
  await expect(sketchFilter).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-index-artwork="balance"]')).toBeFocused()
  expect(failures).toEqual([])
})

test('production page turns, direct progress jumps, pocket and phone layouts remain functional', async ({ page }) => {
  const failures: string[] = []
  page.on('pageerror', (error) => failures.push(error.message))
  await page.goto('/')
  const progress = page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button')
  await expect(progress).toHaveCount(spreads.length)
  await progress.nth(spreads.length - 1).click()
  await expect(page.locator('.turn-leaf').first()).toBeVisible()
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await expect(page.locator('.page-counter')).toHaveText(`Spread ${spreads.length} of ${spreads.length}`)
  await page.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(page.locator('.page-counter')).toHaveText(`Spread 1 of ${spreads.length}`)
  await page.locator('.about-card').click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName(site.name)
  await expect(page.getByRole('link', { name: site.email! })).toHaveAttribute('href', `mailto:${site.email}`)
  await page.keyboard.press('Escape')
  await expect(page.locator('.about-card')).toBeFocused()
  await page.screenshot({ path: 'test-results/production-home-desktop.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.book-shell')).toHaveAttribute('data-reading-mode', 'single')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/production-home-phone.png' })
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('All works')
  await page.screenshot({ path: 'test-results/production-gallery-phone.png' })
  expect(failures).toEqual([])
})
