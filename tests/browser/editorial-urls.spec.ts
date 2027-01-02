import { expect, test } from '@playwright/test'
import { artworks } from '../../src/data/artworks'
import { featuredArtworkIds, primaryArtworks } from '../../src/data/editorial'
import { spreads } from '../../src/data/bookLayout'
import { collectionResults, defaultFilters } from '../../src/lib/collection'

const artworkParam = (url: string) => new URL(url).searchParams.get('artwork')

for (const [width, height] of [[1920, 920], [1440, 900], [1366, 768], [390, 844]]) {
  test(`featured collage uses the configured portraits completely and clearly at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    if (width === 390) await page.getByRole('button', { name: 'Next page', exact: true }).click()
    const buttons = page.locator('.book-surface [data-book-artwork]')
    expect(await buttons.evaluateAll((elements) => elements.map((element) => (element as HTMLElement).dataset.artworkId))).toEqual([...featuredArtworkIds])
    const boxes = []
    for (const button of await buttons.all()) {
      await expect(button.locator('.asset-image')).toHaveAttribute('data-image-state', 'loaded')
      const image = button.locator('img')
      await expect(image).toHaveCSS('object-fit', 'contain')
      const box = (await image.boundingBox())!
      const paper = (await button.locator('xpath=ancestor::section').boundingBox())!
      expect(box.x).toBeGreaterThan(paper.x + 5)
      expect(box.x + box.width).toBeLessThan(paper.x + paper.width - 5)
      expect(box.y).toBeGreaterThan(paper.y + 5)
      expect(box.y + box.height).toBeLessThan(paper.y + paper.height - 5)
      expect(box.height).toBeGreaterThan(box.width)
      boxes.push(box)
    }
    for (let first = 0; first < boxes.length; first++) {
      for (let second = first + 1; second < boxes.length; second++) {
        const a = boxes[first], b = boxes[second]
        const overlap = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
        expect(overlap).toBe(0)
      }
    }
    expect(boxes[0].height).toBeGreaterThan(boxes[1].height * 1.2)
    await page.screenshot({ path: `test-results/editorial-home-${width}.png` })
  })
}

test('homepage details use only the featured sequence, replace step URLs, and return to the opening trigger', async ({ page }) => {
  await page.goto('/?ref=cv#portfolio')
  const origin = page.locator('.book-surface [data-artwork-id="balance"]')
  const historyLength = await page.evaluate(() => history.length)
  await origin.click()
  await expect.poll(() => artworkParam(page.url())).toBe('balance')
  expect(await page.evaluate(() => history.length)).toBe(historyLength + 1)
  await expect(page.getByRole('button', { name: 'Previous artwork', exact: true })).toBeDisabled()
  for (let index = 0; index < featuredArtworkIds.length; index++) {
    await expect.poll(() => artworkParam(page.url())).toBe(featuredArtworkIds[index])
    await expect(page.locator('.artwork-navigation > span')).toHaveText(`0${index + 1} / 03`)
    if (index < 2) await page.getByRole('button', { name: 'Next artwork', exact: true }).click()
  }
  await expect(page.getByRole('button', { name: 'Next artwork', exact: true })).toBeDisabled()
  expect(await page.evaluate(() => history.length)).toBe(historyLength + 1)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Oil portrait study of old woman', exact: true })).toBeVisible()
  await expect(page.locator('.artwork-navigation > span')).toHaveText('03 / 03')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(origin).toBeFocused()
  await expect(page.locator('.page-counter')).toHaveText(`Spread 1 of ${spreads.length}`)
  expect(new URL(page.url()).searchParams.get('ref')).toBe('cv')
  expect(new URL(page.url()).hash).toBe('#portfolio')
  expect(artworkParam(page.url())).toBeNull()
})

test('secondary gallery URLs survive refresh and Back/Forward with exact filters, scroll, focus and notebook anchor', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button').nth(2).click()
  const position = await page.locator('.book-shell').getAttribute('data-position')
  const counter = await page.locator('.page-counter').textContent()
  await page.getByRole('button', { name: 'All works', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Drawings', exact: true }).click()
  await page.getByRole('combobox', { name: 'Medium', exact: true }).selectOption('pencil')
  await page.getByRole('combobox', { name: 'Year', exact: true }).selectOption('2020')
  await page.getByRole('combobox', { name: 'Order', exact: true }).selectOption('oldest')
  const origin = page.locator('[data-index-artwork="bust-sketch-2"]')
  await origin.scrollIntoViewIfNeeded()
  const scroll = await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)
  const length = await page.evaluate(() => history.length)
  await origin.click()
  await expect.poll(() => artworkParam(page.url())).toBe('bust-sketch-2')
  await page.getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect.poll(() => artworkParam(page.url())).toBe('car-sketch')
  await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1.5')
  expect(await page.evaluate(() => history.length)).toBe(length + 1)
  await page.reload()
  await expect(dialog.getByRole('heading', { name: 'Car Sketch', exact: true })).toBeVisible()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', position!)
  await page.goBack()
  await expect(dialog.getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
  await expect(origin).toBeFocused()
  await expect(page.getByRole('combobox', { name: 'Medium', exact: true })).toHaveValue('pencil')
  await expect(page.getByRole('combobox', { name: 'Year', exact: true })).toHaveValue('2020')
  await expect(page.getByRole('combobox', { name: 'Order', exact: true })).toHaveValue('oldest')
  expect(await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)).toBeCloseTo(scroll, 0)
  await page.goForward()
  await expect(dialog.getByRole('heading', { name: 'Car Sketch', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Close artwork and return to All works', exact: true }).click()
  await expect(origin).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', position!)
  await expect(page.locator('.page-counter')).toHaveText(counter!)
  expect(artworkParam(page.url())).toBeNull()
  // The base entry now represents the book. Browser Back should restore that
  // state; the visible Back to All Works action should honor its own label.
  await page.goForward()
  await expect(dialog.getByRole('heading', { name: 'Car Sketch', exact: true })).toBeVisible()
  await page.goBack()
  await expect(dialog).not.toBeVisible()
  await page.goForward()
  await expect(dialog.getByRole('heading', { name: 'Car Sketch', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Back to All Works', exact: false }).click()
  await expect(dialog.getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Medium', exact: true })).toHaveValue('pencil')
  await expect(origin).toBeFocused()
})

test('notebook artwork URLs refresh with primary navigation and all dismissal controls restore the spread', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  const origin = page.locator('.book-surface [data-artwork-id="fleeting-eternity"]')
  await origin.click()
  const paintings = primaryArtworks(artworks).filter((artwork) => artwork.section === 'paintings')
  await expect(page.locator('.artwork-navigation > span')).toHaveText(`01 / 0${paintings.length}`)
  await page.getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect.poll(() => artworkParam(page.url())).toBe('colorful-abstract')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Colorful abstract', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Back to book', exact: false }).click()
  await expect(origin).toBeFocused()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'fleeting-eternity')
  await page.goForward()
  await expect(page.getByRole('heading', { name: 'Colorful abstract', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(origin).toBeFocused()
  expect(artworkParam(page.url())).toBeNull()
})

test('direct primary links close locally and preserve unrelated URL information without adding history', async ({ page }) => {
  await page.goto('/?ref=resume&artwork=oil-portrait-study#art')
  const length = await page.evaluate(() => history.length)
  await expect(page.getByRole('heading', { name: 'Oil portrait study of old woman', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Close artwork', exact: true }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'oil-portrait-study')
  await expect(page.locator('.book-surface [data-artwork-id="oil-portrait-study"]')).toBeFocused()
  expect(await page.evaluate(() => history.length)).toBe(length)
  expect(artworkParam(page.url())).toBeNull()
  expect(new URL(page.url()).searchParams.get('ref')).toBe('resume')
  expect(new URL(page.url()).hash).toBe('#art')
})

test('direct secondary links remain reachable after refresh and close to their visible All Works entry', async ({ page }) => {
  await page.goto('/?artwork=sketch-portrait-study')
  await expect(page.getByRole('heading', { name: 'Sketch Portrait Study', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sketch Portrait Study', exact: true })).toBeVisible()
  await expect(page.locator('.viewer-image-area .asset-image')).toHaveAttribute('data-image-state', 'loaded')
  await page.keyboard.press('Escape')
  const entry = page.locator('[data-index-artwork="sketch-portrait-study"]')
  await expect(entry).toBeFocused()
  await expect(entry).toBeInViewport()
  await expect(page.locator('[data-index-artwork]')).toHaveCount(24)
  expect(artworkParam(page.url())).toBeNull()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'All works', exact: true })).toBeFocused()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
})

test('invalid artwork links recover to the notebook and leave the catalog intact', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?ref=invalid&artwork=not-a-work')
  await expect(page.getByRole('heading', { name: 'Rachel Jiang', exact: true })).toBeVisible()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  expect(artworkParam(page.url())).toBeNull()
  expect(new URL(page.url()).searchParams.get('ref')).toBe('invalid')
  await page.getByRole('button', { name: 'All works', exact: true }).click()
  expect(await page.locator('[data-index-artwork]').evaluateAll((elements) => elements.map((element) => (element as HTMLElement).dataset.indexArtwork))).toEqual(collectionResults(artworks, defaultFilters).map((artwork) => artwork.id))
  expect(errors).toEqual([])
})

test('native skip-link hash navigation preserves the notebook anchor and Back behavior', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  await page.locator('.skip-link').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#sketchbook')).toBeFocused()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'fleeting-eternity')
  expect(new URL(page.url()).hash).toBe('#sketchbook')
  await page.goBack()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'fleeting-eternity')
})

test('repeated close requests consume one detail entry and history listeners clean up across development remounts', async ({ page }) => {
  await page.addInitScript(() => {
    const active = new Set<EventListenerOrEventListenerObject>()
    const add = window.addEventListener, remove = window.removeEventListener
    window.addEventListener = function (type: string, callback: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
      if (type === 'popstate' && callback) active.add(callback)
      if (callback) return add.call(this, type, callback, options)
    }
    window.removeEventListener = function (type: string, callback: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions) {
      if (type === 'popstate' && callback) active.delete(callback)
      if (callback) return remove.call(this, type, callback, options)
    }
    Object.assign(window, { historyListenerCount: () => active.size })
  })
  const listeners = () => page.evaluate(() => (window as unknown as { historyListenerCount: () => number }).historyListenerCount())
  await page.goto('/tests/browser/lifecycle.html')
  await expect.poll(listeners).toBe(1)
  await page.getByRole('button', { name: 'All works', exact: true }).click()
  await page.locator('[data-index-artwork="oil-study-2"]').click()
  await expect.poll(() => artworkParam(page.url())).toBe('oil-study-2')
  await page.locator('.close-control').evaluate((element) => { (element as HTMLButtonElement).click(); (element as HTMLButtonElement).click() })
  await expect(page.getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
  expect(artworkParam(page.url())).toBeNull()
  await page.evaluate(() => window.mountPortfolio(false))
  await expect.poll(listeners).toBe(0)
  await page.evaluate(() => window.mountPortfolio(true))
  await expect.poll(listeners).toBe(1)
  await expect(page.getByRole('dialog')).not.toBeVisible()
})
