import { expect, test } from '@playwright/test'
import type { Artwork } from '../../src/data/artworks'
import { artworks } from '../../src/data/artworks'
import { featuredArtworkIds, spreads } from '../../src/data/bookLayout'
import { chronologicalArtworks } from '../../src/lib/artworkOrder'
import { collectionResults, defaultFilters } from '../../src/lib/collection'
import { primaryArtworks } from '../../src/data/editorial'

const primary = primaryArtworks(artworks)
const paintings = chronologicalArtworks(primary.filter((artwork) => artwork.section === 'paintings')).map((artwork) => artwork.id)
const drawings = chronologicalArtworks(primary.filter((artwork) => artwork.section === 'sketches')).map((artwork) => artwork.id)

test('notebook chronology continues across spreads in visible reading order with readable typography', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'All Works', exact: true })).toHaveText('All Works')
  await expect(page.locator('.reading-hint')).toHaveText('Scroll sideways or use the arrows.')
  const visited: string[] = []
  for (let index = 1; index < spreads.length; index++) {
    await page.getByRole('button', { name: `Go to spread ${index + 1} of ${spreads.length}:`, exact: false }).click()
    await expect(page.locator('.page-counter')).toHaveText(`Spread ${index + 1} of ${spreads.length}`)
    await expect(page.locator('.page-heading h2:not(.sr-only)')).toHaveCount(1)
    await expect(page.locator('.page-years')).toHaveCount(2)
    await expect(page.getByText('COLOUR & LIGHT', { exact: true })).toHaveCount(0)
    for (const paper of await page.locator('.book-surface .book-page').all()) {
      const images = paper.locator('[data-book-artwork]')
      const ids = await images.evaluateAll((elements) => elements.map((element) => (element as HTMLElement).dataset.artworkId!))
      visited.push(...ids)
      if (ids.length === 2) {
        const first = (await images.nth(0).boundingBox())!, second = (await images.nth(1).boundingBox())!
        if (Math.abs(first.x - second.x) > 40) expect(first.x).toBeLessThan(second.x)
        else expect(first.y).toBeLessThan(second.y)
      }
      for (const title of await paper.locator('.artwork-title').all()) expect(await title.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(16)
      for (const metadata of await paper.locator('.artwork-meta').all()) expect(await metadata.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(14)
    }
    await page.screenshot({ path: `test-results/chronological-spread-${index}.png` })
  }
  expect(visited).toEqual([...paintings, ...drawings])
  expect(new Set(visited).size).toBe(primary.length)
  await expect(page.getByRole('button', { name: 'Next page', exact: true })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Sketches', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('button', { name: 'Drawings', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  const origin = page.locator(`.book-surface [data-artwork-id="${paintings[0]}"]`)
  await origin.click()
  for (let index = 0; index < paintings.length; index++) {
    await expect(page.getByRole('dialog').getByRole('heading', { name: artworks.find((artwork) => artwork.id === paintings[index])!.title, exact: true })).toBeVisible()
    if (index < paintings.length - 1) await page.getByRole('button', { name: 'Next artwork', exact: true }).click()
  }
  await expect(page.getByRole('button', { name: 'Next artwork', exact: true })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(origin).toBeFocused()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', paintings[0])
})

test('gallery featured default and mixed-media filtering remain independent of book chronology', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  const dialog = page.getByRole('dialog')
  const entries = page.locator('[data-index-artwork]')
  const ids = () => entries.evaluateAll((elements) => elements.map((element) => (element as HTMLElement).dataset.indexArtwork))
  const featured = [...featuredArtworkIds, ...chronologicalArtworks(artworks.filter((item) => !(featuredArtworkIds as readonly string[]).includes(item.id))).map((item) => item.id)]
  await expect(dialog.getByRole('combobox', { name: 'Order', exact: true })).toHaveValue('featured')
  expect(await ids()).toEqual(featured)
  await dialog.getByRole('combobox', { name: 'Medium', exact: true }).selectOption('mixed media')
  await expect(entries).toHaveCount(1)
  await entries.first().click()
  await expect(page.locator('.artwork-metadata')).toContainText('Mixed Media')
  await expect(dialog.getByRole('button', { name: 'Back to book', exact: false })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Back to All Works', exact: false }).click()
  await expect(dialog.getByRole('combobox', { name: 'Medium', exact: true })).toHaveValue('mixed media')
  await expect(entries.first()).toBeFocused()
  await dialog.getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(dialog.getByRole('combobox', { name: 'Medium', exact: true })).toHaveValue('all')
  await dialog.getByRole('button', { name: 'Reset filters', exact: true }).click()
  expect(await ids()).toEqual(featured)
  await expect(dialog.getByRole('combobox', { name: 'Order', exact: true })).toHaveValue('featured')
  await dialog.getByRole('button', { name: 'Paintings', exact: true }).click()
  await dialog.getByRole('combobox', { name: 'Order', exact: true }).selectOption('oldest')
  const ordered = collectionResults(artworks, { ...defaultFilters, section: 'paintings', order: 'oldest' })
  const origin = page.locator(`[data-index-artwork="${ordered.at(-1)!.id}"]`)
  await origin.scrollIntoViewIfNeeded()
  const scroll = await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)
  await origin.click()
  await page.getByRole('button', { name: 'Previous artwork', exact: true }).click()
  await expect(dialog.getByRole('heading', { name: ordered.at(-2)!.title, exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Back to All Works', exact: false }).click()
  await expect(origin).toBeFocused()
  expect(await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)).toBeCloseTo(scroll, 0)
  await expect(dialog.getByRole('combobox', { name: 'Order', exact: true })).toHaveValue('oldest')
  await expect(dialog.getByRole('button', { name: 'Paintings', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', paintings[0])
  await expect(page.locator('.page-counter')).toHaveText(`Spread 2 of ${spreads.length}`)
})

test('viewer allocates compact metadata space and accommodates long existing material without losing fit or return state', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  await page.locator('[data-index-artwork="fleeting-eternity"]').click()
  await expect(page.locator('.viewer-compact')).toBeVisible()
  const compactWidth = (await page.locator('.viewer-information').boundingBox())!.width
  expect((await page.locator('.viewer-image-area').boundingBox())!.width).toBeGreaterThan(compactWidth * 2.5)
  expect(compactWidth).toBeLessThanOrEqual(260)
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1.5')
  await page.getByRole('button', { name: 'Fit image', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1')
  await page.screenshot({ path: 'test-results/viewer-compact.png' })
  await page.keyboard.press('Escape')
  // Exercise optional existing-content behavior in this browser only. No
  // description/process material is added to Rachel's actual artwork records.
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').find((entry) => entry.name.includes('/src/data/artworks.ts'))!.name
    const data = await import(url) as { artworks: Artwork[] }
    const artwork = data.artworks.find((artwork) => artwork.id === 'fleeting-eternity')!
    artwork.note = 'Existing longer artwork note. '.repeat(100)
    artwork.processImages = [{ image: artwork.image, alt: artwork.alt, width: artwork.width, height: artwork.height }]
  })
  await page.locator('[data-index-artwork="fleeting-eternity"]').click()
  await expect(page.locator('.viewer-extended')).toBeVisible()
  expect((await page.locator('.viewer-information').boundingBox())!.width).toBeGreaterThan(compactWidth)
  expect(await page.locator('.viewer-description').evaluate((element) => element.scrollHeight > element.clientHeight)).toBeTruthy()
  await page.locator('.viewer-description').evaluate((element) => { element.scrollTop = element.scrollHeight })
  await expect(page.locator('.process-image')).toBeInViewport()
  await expect(page.locator('.process-image .asset-image')).toHaveAttribute('data-image-state', 'loaded')
  expect(await page.locator('.process-image img').getAttribute('src')).toBe(await page.locator('.viewer-image').getAttribute('src'))
  await expect(page.getByRole('button', { name: 'Next artwork', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-index-artwork="fleeting-eternity"]')).toBeFocused()
})
