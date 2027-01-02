import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import type { Artwork } from '../../src/data/artworks'
import { artworks } from '../../src/data/artworks'
import { spreads } from '../../src/data/bookLayout'
import { collectionResults, defaultFilters } from '../../src/lib/collection'
import { primaryArtworks } from '../../src/data/editorial'

const dialog = (page: Page) => page.getByRole('dialog')
const bookPosition = (page: Page) => page.locator('.book-shell').getAttribute('data-position')
async function openIndex(page: Page) {
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  await expect(dialog(page)).toBeVisible()
  await expect(dialog(page).getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
}
async function paintings(page: Page) {
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  await expect(page.locator('#book-pages')).toHaveAttribute('data-turning', 'false')
}
async function fitted(page: Page) {
  await expect(page.locator('.viewer-image-area .asset-image')).toHaveAttribute('data-image-state', 'loaded')
  await expect.poll(() => page.locator('.viewer-image').evaluate((element) => element.clientWidth)).toBeGreaterThan(0)
  return page.locator('.viewer-image').evaluate((element) => {
    const image = element as HTMLImageElement
    const viewport = image.closest('.zoom-viewport')!
    // Preserve subpixel dimensions: rounding clientWidth before multiplying
    // can make an exact 2× zoom differ by one CSS pixel in this assertion.
    const rect = image.getBoundingClientRect()
    return { width: rect.width, height: rect.height, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight, availableWidth: viewport.clientWidth, availableHeight: viewport.clientHeight }
  })
}

test('index entries are unique, filters derive from the data, and filtered detail order has boundaries', async ({ page }) => {
  await page.goto('/')
  await openIndex(page)
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  const ids = await page.locator('[data-index-artwork]').evaluateAll((entries) => entries.map((entry) => (entry as HTMLElement).dataset.indexArtwork))
  expect(ids).toHaveLength(artworks.length)
  expect(new Set(ids).size).toBe(artworks.length)
  await expect(dialog(page).getByRole('combobox', { name: 'Year', exact: true })).toHaveValue('all')
  expect(ids).toEqual(collectionResults(artworks, defaultFilters).map((artwork) => artwork.id))
  await dialog(page).getByRole('button', { name: 'Paintings', exact: true }).click()
  await expect(page.locator('[data-index-artwork]')).toHaveCount(artworks.filter((artwork) => artwork.section === 'paintings').length)
  await dialog(page).getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(page.locator('[data-index-artwork]')).toHaveCount(artworks.filter((artwork) => artwork.section === 'sketches').length)
  const drawingOrder = collectionResults(artworks, { ...defaultFilters, section: 'sketches' })
  await page.locator(`[data-index-artwork="${drawingOrder[0].id}"]`).click()
  await expect(dialog(page).getByRole('heading', { name: drawingOrder[0].title, exact: true })).toBeVisible()
  await expect(dialog(page).getByRole('button', { name: 'Previous artwork', exact: true })).toBeDisabled()
  const drawingCount = artworks.filter((artwork) => artwork.section === 'sketches').length
  await expect(page.locator('.artwork-navigation > span')).toHaveText(`01 / ${drawingCount}`)
  await dialog(page).getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect(dialog(page).getByRole('heading', { name: drawingOrder[1].title, exact: true })).toBeVisible()
  await expect(dialog(page).getByRole('button', { name: 'Next artwork', exact: true })).toBeEnabled()
  await expect(page.locator('.artwork-navigation > span')).toHaveText(`02 / ${drawingCount}`)
  await page.keyboard.press('Escape')
  await expect(dialog(page).getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
  await expect(dialog(page).getByRole('button', { name: 'Sketches', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator(`[data-index-artwork="${drawingOrder[0].id}"]`)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog(page)).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'All Works', exact: true })).toBeFocused()
})

test('index details restore filters, the exact scroll offset, entry focus and book position', async ({ page }) => {
  await page.goto('/')
  await paintings(page)
  const original = await bookPosition(page)
  await openIndex(page)
  await dialog(page).getByRole('button', { name: 'Paintings', exact: true }).click()
  await dialog(page).getByRole('combobox', { name: 'Order', exact: true }).selectOption('oldest')
  const ordered = collectionResults(artworks, { ...defaultFilters, section: 'paintings', order: 'oldest' })
  const entry = page.locator(`[data-index-artwork="${ordered.at(-1)!.id}"]`)
  await entry.scrollIntoViewIfNeeded()
  const scroll = await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)
  expect(scroll).toBeGreaterThan(0)
  await entry.click()
  await fitted(page)
  await dialog(page).getByRole('button', { name: 'Previous artwork', exact: true }).click()
  await dialog(page).getByRole('button', { name: 'Close artwork and return to All works', exact: true }).click()
  expect(await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)).toBeCloseTo(scroll, 0)
  await expect(entry).toBeFocused()
  await expect(dialog(page).getByRole('button', { name: 'Paintings', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(dialog(page).getByRole('combobox', { name: 'Order', exact: true })).toHaveValue('oldest')
  expect(await bookPosition(page)).toBe(original)
  await page.screenshot({ path: 'test-results/m3-index-restored.png' })
  await page.keyboard.press('Escape')
  expect(await bookPosition(page)).toBe(original)
})

test('book figures open the same viewer with section order and restore the activating control', async ({ page }) => {
  await page.goto('/')
  await paintings(page)
  const original = await bookPosition(page)
  const opener = page.locator('.book-surface [data-artwork-id="fleeting-eternity"]')
  await opener.focus()
  await page.keyboard.press('Enter')
  await expect(dialog(page).getByRole('heading', { name: 'Fleeting eternity', exact: true })).toBeVisible()
  await expect(dialog(page).getByRole('button', { name: 'Previous artwork', exact: true })).toBeDisabled()
  await expect(page.locator('.artwork-navigation > span')).toHaveText(`01 / ${String(primaryArtworks(artworks).filter((artwork) => artwork.section === 'paintings').length).padStart(2, '0')}`)
  await expect(page.locator('.artwork-metadata > div')).toHaveCount(2)
  await expect(page.locator('.artwork-metadata')).toContainText('Oil')
  await expect(page.locator('.artwork-metadata')).toContainText('2024')
  await expect(page.locator('.artwork-note, .process-image')).toHaveCount(0)
  await dialog(page).getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect(dialog(page).getByRole('heading', { name: 'Colorful abstract', exact: true })).toBeVisible()
  await page.locator('.zoom-viewport').focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('End')
  expect(await bookPosition(page)).toBe(original)
  await page.keyboard.press('Escape')
  await expect(dialog(page)).not.toBeVisible()
  await expect(opener).toBeFocused()
  expect(await bookPosition(page)).toBe(original)
})

test('zoom and fit work, preserve proportions, allow scrolling, and reset for the next artwork', async ({ page }) => {
  await page.goto('/')
  await openIndex(page)
  await page.locator('[data-index-artwork="fleeting-eternity"]').click()
  const fit = await fitted(page)
  expect(fit.width).toBeLessThan(fit.availableWidth)
  expect(fit.height).toBeLessThan(fit.availableHeight)
  expect(fit.width / fit.height).toBeCloseTo(fit.naturalWidth / fit.naturalHeight, 2)
  await dialog(page).getByRole('button', { name: 'Zoom in', exact: true }).click()
  await dialog(page).getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '2')
  const zoomed = await fitted(page)
  expect(zoomed.width).toBeCloseTo(fit.width * 2, 0)
  expect(zoomed.height).toBeCloseTo(fit.height * 2, 0)
  await page.locator('.zoom-viewport').evaluate((element) => element.scrollTo(100, 100))
  expect(await page.locator('.zoom-viewport').evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  expect(await bookPosition(page)).toBe('welcome')
  await dialog(page).getByRole('button', { name: 'Fit image', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1')
  expect(await page.locator('.zoom-viewport').evaluate((element) => [element.scrollTop, element.scrollLeft])).toEqual([0, 0])
  await expect(dialog(page).getByRole('button', { name: 'Zoom out', exact: true })).toBeDisabled()
  await page.screenshot({ path: 'test-results/m3-detail-desktop.png' })
  for (let index = 0; index < 4; index++) await dialog(page).getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(dialog(page).getByRole('button', { name: 'Zoom in', exact: true })).toBeDisabled()
  await dialog(page).getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1')
  await expect(dialog(page).getByRole('button', { name: 'Next artwork', exact: true })).toBeFocused()
  await dialog(page).getByRole('button', { name: 'Back to All Works', exact: false }).click()
  await expect(dialog(page).getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Back to book', exact: false }).click()
  await expect(dialog(page)).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'All Works', exact: true })).toBeFocused()
})

test('an overlay cancels an unfinished turn and pauses book keyboard and wheel navigation', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Next page', exact: true }).click()
  await page.locator('.turn-leaf').evaluate((element) => element.getAnimations().forEach((animation) => animation.pause()))
  await openIndex(page)
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('End')
  await page.locator('#book-pages').dispatchEvent('wheel', { deltaX: 200, deltaY: 0, bubbles: true })
  const scroll = page.locator('.collection-scroll')
  const rect = await scroll.boundingBox()
  await page.mouse.move(rect!.x + rect!.width * .5, rect!.y + rect!.height * .5)
  await page.mouse.wheel(0, 450)
  await expect.poll(() => scroll.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  expect(await bookPosition(page)).toBe('welcome')
  await page.keyboard.press('Escape')
  await expect(page.locator('#book-pages')).toHaveAttribute('data-turning', 'false')
  expect(await bookPosition(page)).toBe('welcome')
  await page.getByRole('button', { name: 'Next page', exact: true }).click()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'fleeting-eternity')
})

test('artwork buttons still permit horizontal page scrolling and protect selection and browser zoom', async ({ page }) => {
  await page.goto('/')
  await paintings(page)
  const artwork = page.locator('.book-surface [data-artwork-id="fleeting-eternity"]')
  const nativeZoom = await artwork.evaluate((element) => element.dispatchEvent(new WheelEvent('wheel', { deltaX: 140, ctrlKey: true, bubbles: true, cancelable: true })))
  expect(nativeZoom).toBeTruthy()
  expect(await bookPosition(page)).toBe('fleeting-eternity')
  const rect = await artwork.boundingBox()
  // Wait for a fresh physical gesture after the synthetic browser-zoom burst.
  await page.waitForTimeout(300)
  await page.mouse.move(rect!.x + rect!.width / 2, rect!.y + rect!.height / 2)
  await page.mouse.wheel(150, 1)
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', spreads[2].pages[0].pageIds[0])
  await expect(dialog(page)).not.toBeVisible()
})

test('one dialog traps focus and each return action matches its destination', async ({ page }) => {
  await page.goto('/')
  await openIndex(page)
  for (let index = 0; index < 20; index++) {
    await page.keyboard.press('Tab')
    expect(await dialog(page).evaluate((element) => element.contains(document.activeElement))).toBeTruthy()
  }
  await page.getByRole('button', { name: 'Home', exact: true, includeHidden: true }).evaluate((element) => element.focus())
  expect(await dialog(page).evaluate((element) => element.contains(document.activeElement))).toBeTruthy()
  await page.locator('[data-index-artwork="silver"]').click()
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  await page.keyboard.press('Shift+Tab')
  expect(await dialog(page).evaluate((element) => element.contains(document.activeElement))).toBeTruthy()
  await dialog(page).getByRole('button', { name: 'Back to All Works', exact: false }).click()
  await expect(dialog(page).getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Back to book', exact: false }).click()
  await expect(dialog(page)).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'All Works', exact: true })).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
})

test('usable year data enables the year filter and empty results offer a working reset', async ({ page }) => {
  await page.goto('/')
  // Fixture changes exist in this browser context only, never in artwork data.
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').find((entry) => entry.name.includes('/src/data/artworks.ts'))!.name
    const module = await import(url) as { artworks: Artwork[] }
    module.artworks.forEach((artwork) => { artwork.year = null })
    module.artworks[0].year = 2024
  })
  await openIndex(page)
  await dialog(page).getByRole('combobox', { name: 'Year', exact: true }).selectOption('2024')
  await expect(page.locator('[data-index-artwork]')).toHaveCount(1)
  await dialog(page).getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(dialog(page).getByText('No works match these filters.', { exact: true })).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Show all works', exact: true }).click()
  await expect(page.locator('[data-index-artwork]')).toHaveCount(artworks.length)
  await expect(dialog(page).getByRole('combobox', { name: 'Year', exact: true })).toHaveValue('all')
})

test('portrait, square, landscape and panorama geometry remains complete in book mats and viewer', async ({ page }) => {
  await page.goto('/')
  await paintings(page)
  for (const [width, height] of [[600, 1000], [800, 800], [1200, 800], [3200, 400]]) {
    await page.evaluate(async ({ width, height }) => {
      const url = performance.getEntriesByType('resource').find((entry) => entry.name.includes('/src/data/artworks.ts'))!.name
      const module = await import(url) as { artworks: Artwork[] }
      Object.assign(module.artworks.find((artwork) => artwork.id === 'fleeting-eternity')!, { width, height, image: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#4d7261"/><rect x="2" y="2" width="${width - 4}" height="${height - 4}" fill="none" stroke="#e1be6e" stroke-width="4"/></svg>`)}` })
    }, { width, height })
    await page.locator('.book-surface [data-artwork-id="fleeting-eternity"]').click()
    const fit = await fitted(page)
    await expect.poll(() => page.locator('.viewer-image').evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBe(width)
    expect(fit.width / fit.height).toBeCloseTo(width / height, 1)
    expect(fit.width).toBeLessThanOrEqual(fit.availableWidth)
    expect(fit.height).toBeLessThanOrEqual(fit.availableHeight)
    const image = page.locator('.book-surface [data-artwork-id="fleeting-eternity"] img')
    await expect(image).toHaveAttribute('width', String(width))
    await expect(image).toHaveAttribute('height', String(height))
    expect(await image.evaluate((element) => getComputedStyle(element).objectFit)).toBe('contain')
    await page.keyboard.press('Escape')
    await expect(dialog(page)).not.toBeVisible()
  }
})

test('unmounting an open modal releases the native dialog and document scroll lock', async ({ page }) => {
  await page.goto('/tests/browser/lifecycle.html')
  await openIndex(page)
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden')
  await page.evaluate(() => window.mountPortfolio(false))
  await expect(page.locator('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
  await page.evaluate(() => window.mountPortfolio(true))
  await expect(dialog(page).getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'All Works', exact: true })).toBeFocused()
})

test('primary images fit notebook pages and all 24 originals remain reachable through the gallery viewer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const visited = new Set<string>()
  for (let index = 0; index < spreads.length; index++) {
    for (const button of await page.locator('.book-surface [data-book-artwork]').all()) {
      const id = (await button.getAttribute('data-artwork-id'))!
      visited.add(id)
      const artwork = artworks.find((item) => item.id === id)!
      const image = button.locator('img')
      await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).complete)).toBeTruthy()
      expect(await image.evaluate((element) => [(element as HTMLImageElement).naturalWidth, (element as HTMLImageElement).naturalHeight])).toEqual([artwork.width, artwork.height])
      expect(await image.evaluate((element) => getComputedStyle(element).objectFit)).toBe('contain')
      const pageBox = await button.locator('xpath=ancestor::section').boundingBox()
      const caption = button.locator('xpath=ancestor::figure').locator('figcaption')
      if (await caption.count()) {
        const box = (await caption.boundingBox())!
        expect(box.y + box.height).toBeLessThan(pageBox!.y + pageBox!.height)
      }
    }
    if (index < spreads.length - 1) await page.getByRole('button', { name: 'Next page', exact: true }).click()
  }
  expect([...visited].sort()).toEqual(primaryArtworks(artworks).map((artwork) => artwork.id).sort())
  await openIndex(page)
  const ordered = collectionResults(artworks, defaultFilters)
  await page.locator(`[data-index-artwork="${ordered[0].id}"]`).click()
  for (let index = 0; index < ordered.length; index++) {
    await expect(dialog(page).getByRole('heading', { name: ordered[index].title, exact: true })).toBeVisible()
    await expect.poll(() => page.locator('.viewer-image').evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBe(ordered[index].width)
    const fit = await fitted(page)
    expect(fit.naturalHeight).toBe(ordered[index].height)
    expect(fit.width / fit.height).toBeCloseTo(ordered[index].width / ordered[index].height, 2)
    expect(fit.width).toBeLessThan(fit.availableWidth)
    expect(fit.height).toBeLessThan(fit.availableHeight)
    if (index < artworks.length - 1) await dialog(page).getByRole('button', { name: 'Next artwork', exact: true }).click()
  }
  await expect(dialog(page).getByRole('button', { name: 'Next artwork', exact: true })).toBeDisabled()
})

test('desktop overlays fit a shorter screen and retain their artwork while resizing', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/')
  await openIndex(page)
  await page.screenshot({ path: 'test-results/m3-index-1366.png' })
  await page.locator('[data-index-artwork="fleeting-eternity"]').click()
  for (const [width, height] of [[1366, 768], [1920, 920]]) {
    await page.setViewportSize({ width, height })
    const geometry = await fitted(page)
    expect(geometry.width).toBeLessThan(geometry.availableWidth)
    expect(geometry.height).toBeLessThan(geometry.availableHeight)
    for (const selector of ['.portfolio-dialog', '.zoom-controls', '.artwork-navigation', '.viewer-header']) {
      const box = (await page.locator(selector).boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(height)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
    await expect(dialog(page).getByRole('heading', { name: 'Fleeting eternity', exact: true })).toBeVisible()
    expect(await bookPosition(page)).toBe('welcome')
  }
})
