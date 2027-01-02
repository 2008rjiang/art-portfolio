import { expect, test } from '@playwright/test'
import { artworks } from '../../src/data/artworks'
import { featuredArtworkIds, spreads } from '../../src/data/bookLayout'
import { chronologicalArtworks } from '../../src/lib/artworkOrder'
import { collectionResults, defaultFilters } from '../../src/lib/collection'
import { primaryArtworks } from '../../src/data/editorial'

for (const [width, height] of [[1920, 920], [1440, 900], [1366, 768]]) {
  test(`revised desktop comparisons preserve full images, reading order and clear captions at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const targets = page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button')
    await expect(targets).toHaveCount(spreads.length)
    const seen: string[] = []
    for (let index = 1; index < spreads.length; index++) {
      await targets.nth(index).click()
      await expect(page.locator('.page-counter')).toHaveText(`Spread ${index + 1} of ${spreads.length}`)
      await expect(targets.nth(index)).toHaveAttribute('aria-current', 'step')
      for (const paper of await page.locator('.book-surface .book-page').all()) {
        const pageBox = (await paper.boundingBox())!
        const heading = (await paper.locator('.page-heading').boundingBox())!
        const buttons = paper.locator('[data-book-artwork]')
        for (const button of await buttons.all()) {
          seen.push((await button.getAttribute('data-artwork-id'))!)
          const holder = button.locator('.asset-image'), image = button.locator('img')
          await expect(holder).toHaveAttribute('data-image-state', 'loaded')
          const box = (await image.boundingBox())!
          const caption = (await button.locator('xpath=ancestor::figure').locator('figcaption').boundingBox())!
          expect(box.x).toBeGreaterThanOrEqual(pageBox.x + 20)
          expect(box.x + box.width).toBeLessThanOrEqual(pageBox.x + pageBox.width - 20)
          expect(box.y).toBeGreaterThan(heading.y + heading.height + 5)
          expect(caption.y).toBeGreaterThanOrEqual(box.y + box.height + 3)
          expect(caption.y + caption.height).toBeLessThan(pageBox.y + pageBox.height - 10)
          const natural = await image.evaluate((element) => { const image = element as HTMLImageElement; return image.naturalWidth / image.naturalHeight })
          expect(box.width / box.height).toBeCloseTo(natural, 2)
          await expect(image).toHaveCSS('object-fit', 'contain')
        }
        if (await buttons.count() === 2) {
          const first = (await buttons.first().boundingBox())!, second = (await buttons.last().boundingBox())!
          const stacked = await paper.locator('.composition-stack').count()
          if (stacked) expect(first.y + first.height).toBeLessThan(second.y - 10)
          else expect(first.x + first.width).toBeLessThan(second.x - 10)
        }
      }
      if (width !== 1920) await page.screenshot({ path: `test-results/interior-${width}-spread-${index + 1}.png` })
    }
    const expected = (['paintings', 'sketches'] as const).flatMap((section) => chronologicalArtworks(primaryArtworks(artworks).filter((artwork) => artwork.section === section)).map((artwork) => artwork.id))
    expect(seen).toEqual(expected)
    await expect(page.getByRole('button', { name: 'Next page', exact: true })).toBeDisabled()
    await targets.first().click()
    await expect(page.getByRole('button', { name: 'Previous page', exact: true })).toBeDisabled()
  })
}

test('selected landscape comparisons and featured portrait retain space and the primary section viewer order', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const spreadIndex = spreads.findIndex((spread) => spread.pages.some((paper) => paper.artworkIds.includes('masquerade')))
  await page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button').nth(spreadIndex).click()
  const oil = page.locator('.book-surface [data-artwork-id="oil-portrait-study"]')
  const second = page.locator('.book-surface [data-artwork-id="masquerade"]')
  const third = page.locator('.book-surface [data-artwork-id="abstract-acrylic-1"]')
  const portrait = (await oil.boundingBox())!, landscape = (await second.boundingBox())!, next = (await third.boundingBox())!
  expect(portrait.height).toBeGreaterThan(landscape.height * 1.8)
  expect(landscape.y + landscape.height).toBeLessThan(next.y)
  // The comparison fills the available height instead of centering a short
  // band of equal-width landscape thumbnails across an otherwise empty page.
  const group = (await second.locator('xpath=ancestor::div[contains(@class,"composed-artworks")]').boundingBox())!
  expect((next.y + next.height - landscape.y) / group.height).toBeGreaterThan(.85)
  const anchor = await page.locator('.book-shell').getAttribute('data-position')
  await second.click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Masquerade', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Abstract acrylic painting', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next artwork', exact: true })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(second).toBeFocused()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', anchor!)
})

test('featured remainder is chronological and filtered details preserve collection and notebook context', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button').nth(3).click()
  const anchor = await page.locator('.book-shell').getAttribute('data-position')
  const progress = await page.locator('.page-counter').textContent()
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  const entries = page.locator('[data-index-artwork]')
  const ids = () => entries.evaluateAll((elements) => elements.map((element) => (element as HTMLElement).dataset.indexArtwork))
  const remaining = chronologicalArtworks(artworks.filter((artwork) => !(featuredArtworkIds as readonly string[]).includes(artwork.id)))
  expect(await ids()).toEqual([...featuredArtworkIds, ...remaining.map((artwork) => artwork.id)])
  await expect(entries).toHaveCount(24)
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Drawings', exact: true }).click()
  await dialog.getByRole('combobox', { name: 'Medium', exact: true }).selectOption('pencil')
  const expected = collectionResults(artworks, { ...defaultFilters, section: 'sketches', medium: 'pencil' })
  expect(await ids()).toEqual(expected.map((artwork) => artwork.id))
  const origin = page.locator(`[data-index-artwork="${expected.at(-2)!.id}"]`)
  await origin.scrollIntoViewIfNeeded()
  const scroll = await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)
  await origin.click()
  await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1.5')
  await page.getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect(dialog.getByRole('heading', { name: expected.at(-1)!.title, exact: true })).toBeVisible()
  await expect(page.locator('.zoom-viewport')).toHaveAttribute('data-zoom', '1')
  await expect(page.getByRole('button', { name: 'Next artwork', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Back to All Works', exact: false }).click()
  await expect(origin).toBeFocused()
  expect(await page.locator('.collection-scroll').evaluate((element) => element.scrollTop)).toBeCloseTo(scroll, 0)
  await expect(dialog.getByRole('combobox', { name: 'Medium', exact: true })).toHaveValue('pencil')
  await expect(dialog.getByRole('combobox', { name: 'Order', exact: true })).toHaveValue('featured')
  await page.getByRole('button', { name: 'Reset filters', exact: true }).click()
  expect(await ids()).toEqual([...featuredArtworkIds, ...remaining.map((artwork) => artwork.id)])
  for (const order of ['newest', 'oldest'] as const) {
    await dialog.getByRole('combobox', { name: 'Order', exact: true }).selectOption(order)
    expect(await ids()).toEqual(chronologicalArtworks(artworks, order).map((artwork) => artwork.id))
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', anchor!)
  await expect(page.locator('.page-counter')).toHaveText(progress!)
})
