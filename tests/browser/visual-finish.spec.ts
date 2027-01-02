import { expect, test } from '@playwright/test'
import { artworks } from '../../src/data/artworks'
import { pages } from '../../src/data/bookLayout'

for (const width of [1440, 1024, 800]) {
  test(`gallery controls share compact aligned geometry and retain filtering/reset/focus at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/?view=all-works&ref=finish')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName('All works')
    const panel = (await page.locator('.collection-panel').boundingBox())!
    const controls = page.locator('.collection-panel .overlay-header .paper-control, .collection-filters button, .collection-select select, .reset-filters')
    await expect(controls).toHaveCount(8)
    const rows = new Map<number, { x: number; width: number }[]>()
    for (const control of await controls.all()) {
      const rect = (await control.boundingBox())!
      expect(rect.height).toBeGreaterThanOrEqual(34)
      expect(rect.height).toBeLessThanOrEqual(38)
      expect(rect.x).toBeGreaterThan(panel.x + 10)
      expect(rect.x + rect.width).toBeLessThan(panel.x + panel.width - 10)
      await expect(control).toHaveCSS('border-top-width', '1px')
      const key = Math.round(rect.y)
      rows.set(key, [...rows.get(key) ?? [], { x: rect.x, width: rect.width }])
    }
    for (const row of rows.values()) {
      row.sort((a, b) => a.x - b.x)
      for (let index = 1; index < row.length; index++) expect(row[index].x - row[index - 1].x - row[index - 1].width).toBeGreaterThanOrEqual(5)
    }
    expect(await page.locator('.collection-panel').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBeTruthy()
    await expect(page.getByRole('group', { name: 'Filter artworks by section' }).getByRole('button')).toHaveText(['All', 'Paintings', 'Sketches'])
    const medium = page.getByRole('combobox', { name: 'Medium', exact: true })
    const year = page.getByRole('combobox', { name: 'Year', exact: true })
    const order = page.getByRole('combobox', { name: 'Order', exact: true })
    for (const select of [medium, year, order]) expect(await select.evaluate((element) => element.tagName)).toBe('SELECT')
    const reset = page.getByRole('button', { name: 'Reset filters', exact: true })
    await expect(reset).toHaveCSS('text-decoration-line', 'none')
    await dialog.getByRole('button', { name: 'Sketches', exact: true }).click()
    await year.selectOption('2024')
    await order.selectOption('oldest')
    const expected = artworks.filter((artwork) => artwork.section === 'sketches' && artwork.year === 2024)
    expect(await page.locator('[data-index-artwork]').evaluateAll((elements) => elements.map((element) => (element as HTMLElement).dataset.indexArtwork))).toEqual(expected.map((artwork) => artwork.id))
    await reset.focus()
    await page.keyboard.press('Shift+Tab')
    await expect(order).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(reset).toBeFocused()
    expect(await reset.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')
    expect(await reset.evaluate((element) => getComputedStyle(element).outlineColor)).toBe('rgb(35, 48, 33)')
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-index-artwork]')).toHaveCount(artworks.length)
    await expect(medium).toHaveValue('all')
    await expect(year).toHaveValue('all')
    await expect(order).toHaveValue('featured')
    await expect(dialog.getByRole('button', { name: 'All', exact: true })).toHaveAttribute('aria-pressed', 'true')
    expect(new URL(page.url()).searchParams.get('view')).toBe('all-works')
    for (let index = 0; index < 3; index++) await expect(page.locator('.collection-grid .asset-image').nth(index)).toHaveAttribute('data-image-state', 'loaded')
    await page.screenshot({ path: `test-results/visual-finish-controls-${width}.png` })
    await dialog.getByRole('button', { name: 'Back to book', exact: false }).click()
    await expect(page.getByRole('button', { name: 'All Works', exact: true })).toBeFocused()
    expect(new URL(page.url()).searchParams.get('ref')).toBe('finish')
    expect(new URL(page.url()).searchParams.get('view')).toBeNull()
  })
}

test('Sketches labels the notebook, progress, announcements, gallery and viewer without renaming works', async ({ page }) => {
  await page.goto('/?view=sketches')
  await expect(page.locator('.book-surface .primary-heading h2')).toHaveText('Sketches')
  for (const paper of await page.locator('.book-surface .book-page').all()) await expect(paper).toHaveAttribute('aria-label', /^Sketches,/)
  await expect(page.locator('.book-area > .sr-only[role="status"]')).toContainText('Sketches')
  await expect(page.locator('.progress-segment[aria-current]')).toHaveAttribute('aria-label', /Sketches/)
  const first = pages.find((page) => page.section === 'sketches')!.id
  const work = artworks.find((artwork) => artwork.id === first)!
  const opener = page.locator(`.book-surface [data-artwork-id="${first}"]`)
  await opener.click()
  await expect(page.getByRole('heading', { name: work.title, exact: true })).toBeVisible()
  await expect(page.locator('.viewer-section')).toHaveText('Sketches')
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  await expect(page.getByRole('group', { name: 'Filter artworks by section' }).getByRole('button')).toHaveText(['All', 'Paintings', 'Sketches'])
})
