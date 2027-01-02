import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { pages, spreads } from '../../src/data/bookLayout'
import { getArtwork } from '../../src/data/artworks'

const drawings = pages.filter((page) => page.section === 'sketches').map((page) => getArtwork(page.id))

async function expectUsableLayout(page: Page) {
  await expect(page.locator('#book-pages')).toHaveAttribute('data-turning', 'false')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
  for (const tab of await page.getByRole('navigation', { name: 'Notebook sections' }).getByRole('button').all()) {
    await expect(tab).toBeInViewport()
    const box = await tab.boundingBox()
    if (!box) throw new Error('Missing tab')
    expect(await tab.evaluate((element) => {
      const rect = element.getBoundingClientRect()
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
      return hit === element || element.contains(hit)
    })).toBeTruthy()
  }
  const images = page.locator('.artwork img')
  for (const image of await images.all()) {
    await expect.poll(() => image.evaluate((element) => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)).toBeTruthy()
    const imageBox = await image.boundingBox()
    const pageBox = await image.locator('xpath=ancestor::section').boundingBox()
    if (!imageBox || !pageBox) throw new Error('Missing artwork bounds')
    expect(imageBox.x).toBeGreaterThanOrEqual(pageBox.x)
    expect(imageBox.y).toBeGreaterThanOrEqual(pageBox.y)
    expect(imageBox.y + imageBox.height).toBeLessThanOrEqual(pageBox.y + pageBox.height)
  }
  for (const composition of await page.locator('.art-composition').all()) {
    const headingBox = await composition.locator('.page-heading').boundingBox()
    const note = composition.locator('.margin-note')
    const noteBox = await note.count() ? await note.boundingBox() : null
    if (!headingBox) throw new Error('Missing composition bounds')
    for (const artwork of await composition.locator('.artwork').all()) {
      const imageBox = await artwork.locator('img').boundingBox()
      const captionBox = await artwork.locator('figcaption').boundingBox()
      if (!imageBox || !captionBox) throw new Error('Missing artwork bounds')
      expect(imageBox.y).toBeGreaterThan(headingBox.y + headingBox.height)
      if (noteBox) expect(captionBox.y + captionBox.height).toBeLessThan(noteBox.y)
    }
  }
}

test('desktop opening, About card, tabs, and arrow boundaries', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Rachel Jiang' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Previous page' })).toBeDisabled()
  await expect(page.locator('.book-page')).toHaveCount(2)
  await expectUsableLayout(page)
  await page.screenshot({ path: 'test-results/opening-desktop.png', fullPage: true })
  await expect(page.getByRole('button', { name: 'About Rachel' })).toBeVisible()
  await expect(page.locator('.section-cards')).toHaveCount(0)
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'fleeting-eternity')
  await expect(page.getByText('Fleeting eternity', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Paintings', exact: true })).toHaveAttribute('aria-current', 'page')
  await expectUsableLayout(page)
  await page.screenshot({ path: 'test-results/paintings-desktop.png', fullPage: true })
  await page.getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(page.getByText(drawings[0].title, { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next page' })).toBeEnabled()
  await expectUsableLayout(page)
  await page.screenshot({ path: 'test-results/sketches-desktop.png', fullPage: true })
  await page.getByRole('button', { name: 'Previous page' }).click()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', spreads[spreads.findIndex((spread) => spread.id === 'sketches') - 1].pages[0].pageIds[0])
  await page.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
  expect(errors).toEqual([])
})

test('phone pages and resizing retain the current artwork', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.book-page')).toHaveCount(1)
  await expectUsableLayout(page)
  await page.screenshot({ path: 'test-results/opening-phone.png', fullPage: true })
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  await expect(page.getByText('Fleeting eternity', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.getByText('Colorful abstract', { exact: true })).toBeVisible()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'colorful-abstract')
  await expectUsableLayout(page)
  await page.screenshot({ path: 'test-results/paintings-phone.png', fullPage: true })
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.getByText('Colorful abstract', { exact: true })).toBeVisible()
  await expect(page.locator('.book-page')).toHaveCount(2)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'colorful-abstract')
  await expect(page.getByText('Colorful abstract', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(page.getByText(drawings[0].title, { exact: true })).toBeVisible()
  await expectUsableLayout(page)
  await page.screenshot({ path: 'test-results/sketches-phone.png', fullPage: true })
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.getByText(drawings[1].title, { exact: true })).toBeVisible()
})

test('keyboard, reduced motion, and unconfigured contact remain safe', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0)
  await expect(page.getByText('Email to come', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Coming soon', { exact: true })).toHaveCount(0)
  await page.locator('#sketchbook').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'fleeting-eternity')
  await page.keyboard.press('End')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', spreads.at(-1)!.pages[0].pageIds[0])
  await page.keyboard.press('Home')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
  await page.locator('.welcome-introduction').evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
  })
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
  await page.evaluate(() => window.getSelection()?.removeAllRanges())
  await page.getByRole('button', { name: 'Home', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Paintings', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Sketches', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'All Works', exact: true })).toBeFocused()
  await page.locator('.skip-link').focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'About Rachel' })).toBeFocused()
})

test('every phone page has loaded images and clear artwork/caption margins', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  for (let index = 0; index < pages.length; index++) {
    await expectUsableLayout(page)
    await expect(page.locator('.page-counter')).toHaveText(`${String(index + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`)
    if (index < pages.length - 1) await page.getByRole('button', { name: 'Next page' }).click()
  }
  await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled()
})
