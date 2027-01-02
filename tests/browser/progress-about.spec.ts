import { expect, test } from '@playwright/test'
import type { Artwork } from '../../src/data/artworks'
import { artworks } from '../../src/data/artworks'
import { spreads } from '../../src/data/bookLayout'
import { collectionMedia, collectionResults, defaultFilters } from '../../src/lib/collection'
import { site } from '../../src/data/site'

test('progress counts the reading plan, jumps through the engine, and locks until confirmation', async ({ page }) => {
  await page.goto('/')
  const segments = page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button')
  await expect(segments).toHaveCount(spreads.length)
  await expect(page.locator('.page-counter')).toHaveText(`Spread 1 of ${spreads.length}`)
  await segments.nth(2).focus()
  await page.keyboard.press('Enter')
  await page.locator('.book-turn-viewport').evaluate((viewport) => viewport.getAnimations({ subtree: true }).forEach((animation) => animation.pause()))
  await expect(segments.first()).toHaveAttribute('aria-current', 'step')
  for (const segment of await segments.all()) await expect(segment).toBeDisabled()
  await page.getByRole('button', { name: 'Sketches', exact: true }).click()
  await page.locator('.book-turn-viewport').evaluate((viewport) => viewport.getAnimations({ subtree: true }).forEach((animation) => animation.finish()))
  await expect(page.locator('.page-counter')).toHaveText(`Spread 3 of ${spreads.length}`)
  await expect(segments.nth(2)).toHaveAttribute('aria-current', 'step')
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', spreads[2].pages[0].pageIds[0])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await segments.last().focus()
  await page.keyboard.press('Space')
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await expect(page.locator('.page-counter')).toHaveText(`Spread ${spreads.length} of ${spreads.length}`)
  await expect(page.getByRole('button', { name: 'Next page', exact: true })).toBeDisabled()
  await segments.first().click()
  await expect(page.getByRole('button', { name: 'Previous page', exact: true })).toBeDisabled()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
})

test('future progress segments wrap with usable targets and unclipped keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tests/browser/progress.html')
  const strip = page.getByRole('group', { name: 'Notebook spreads' })
  expect(await strip.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBeTruthy()
  const segments = strip.getByRole('button')
  await segments.first().focus()
  for (let index = 1; index < 60; index++) await page.keyboard.press('Tab')
  await expect(segments.last()).toBeFocused()
  const box = (await segments.last().boundingBox())!, area = (await strip.boundingBox())!
  expect(box.width).toBeGreaterThanOrEqual(24)
  expect(box.height).toBeGreaterThanOrEqual(32)
  expect(box.y + box.height + 2).toBeLessThanOrEqual(area.y + area.height)
  expect(box.x).toBeGreaterThanOrEqual(area.x - 1)
  expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width + 1)
  expect(await segments.last().evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')
  await page.keyboard.press('Enter')
  await expect(page.locator('.page-counter')).toHaveText('Spread 60 of 60')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('medium/year/order controls affect only collection details and preserve book progress', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: `Go to spread 3 of ${spreads.length}:`, exact: false }).click()
  const anchor = await page.locator('.book-shell').getAttribute('data-position')
  const count = await page.locator('.page-counter').textContent()
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  const dialog = page.getByRole('dialog')
  const ids = () => page.locator('[data-index-artwork]').evaluateAll((entries) => entries.map((entry) => (entry as HTMLElement).dataset.indexArtwork))
  const medium = dialog.getByRole('combobox', { name: 'Medium', exact: true })
  const year = dialog.getByRole('combobox', { name: 'Year', exact: true })
  const order = dialog.getByRole('combobox', { name: 'Order', exact: true })
  await expect(order).toHaveValue('featured')
  expect(await ids()).toContain('colorful-abstract') // Mixed media remains under All.
  await dialog.getByRole('button', { name: 'Paintings', exact: true }).click()
  expect(await medium.locator('option').allTextContents()).toEqual(['All', ...collectionMedia(artworks, 'paintings').map((medium) => medium.label)])
  await medium.selectOption('oil')
  await year.selectOption('2023')
  await order.selectOption('oldest')
  expect(await ids()).toEqual(['oil-landscape-study', 'oil-portrait-study'])
  await page.locator('[data-index-artwork="oil-landscape-study"]').click()
  await expect(dialog.getByRole('button', { name: 'Previous artwork', exact: true })).toBeDisabled()
  await dialog.getByRole('button', { name: 'Next artwork', exact: true }).click()
  await expect(dialog.getByRole('heading', { name: artworks.find((artwork) => artwork.id === 'oil-portrait-study')!.title, exact: true })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Next artwork', exact: true })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(medium).toHaveValue('oil')
  await expect(year).toHaveValue('2023')
  await expect(order).toHaveValue('oldest')
  await dialog.getByRole('button', { name: 'Drawings', exact: true }).click()
  await expect(medium).toHaveValue('all')
  expect(await medium.locator('option').allTextContents()).toEqual(['All', ...collectionMedia(artworks, 'sketches').map((medium) => medium.label)])
  await expect(year).toHaveValue('2023')
  expect(await ids()).toEqual(collectionResults(artworks, { section: 'sketches', medium: 'all', year: 2023, order: 'oldest' }).map((artwork) => artwork.id))
  await dialog.getByRole('button', { name: 'Reset filters', exact: true }).click()
  expect(await ids()).toEqual(collectionResults(artworks, defaultFilters).map((artwork) => artwork.id))
  await order.selectOption('oldest')
  expect(await ids()).toEqual(collectionResults(artworks, { ...defaultFilters, order: 'oldest' }).map((artwork) => artwork.id))
  expect(await page.locator('.book-shell').getAttribute('data-position')).toBe(anchor)
  expect(await page.locator('.page-counter').textContent()).toBe(count)
  await expect(page.locator('.progress-segment[aria-current]')).toHaveCount(1)
  await page.keyboard.press('Escape')
  expect(await page.locator('.book-shell').getAttribute('data-position')).toBe(anchor)
  expect(await page.locator('.page-counter').textContent()).toBe(count)
})

test('undated works remain last in either collection direction and have a working filter', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').find((entry) => entry.name.includes('/src/data/artworks.ts'))!.name
    const data = await import(url) as { artworks: Artwork[] }
    data.artworks.forEach((artwork) => { if (artwork.year === null) artwork.year = 2022 })
    data.artworks[0].year = null
  })
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  for (const order of ['newest', 'oldest']) {
    await page.getByRole('combobox', { name: 'Order', exact: true }).selectOption(order)
    await expect(page.locator('[data-index-artwork]').last()).toHaveAttribute('data-index-artwork', 'oil-landscape-study')
  }
  await page.getByRole('combobox', { name: 'Year', exact: true }).selectOption('undated')
  await expect(page.locator('[data-index-artwork]')).toHaveCount(1)
  await expect(page.locator('.collection-footer')).toContainText('1 work')
})

for (const width of [1440, 390, 320]) {
  test(`About is usable at ${width}px, traps focus, and restores the notebook and trigger`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const identity = (await page.locator('.identity-note').boundingBox())!
    const introduction = (await page.locator('.welcome-introduction').boundingBox())!
    const about = (await page.locator('.about-card').boundingBox())!
    expect(introduction.y).toBeGreaterThan(identity.y + identity.height)
    expect(introduction.y + introduction.height).toBeLessThan(about.y)
    await page.screenshot({ path: `test-results/opening-about-${width}.png`, fullPage: true })
    const trigger = page.getByRole('button', { name: 'About Rachel' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName('Rachel Jiang')
    await expect(page.locator('dialog[open]')).toHaveCount(1)
    await expect(dialog.getByRole('button', { name: 'Close About' })).toBeFocused()
    await expect(dialog.getByRole('img')).toHaveCount(site.portrait ? 1 : 0)
    const contactCount = Number(Boolean(site.email)) + Number(Boolean(site.resumeUrl))
    await expect(dialog.locator('a')).toHaveCount(contactCount)
    await expect(dialog).toContainText(site.bio)
    expect(await page.locator('.about-panel').evaluate((element) => element.getAnimations().length)).toBe(0)
    await page.keyboard.press('Shift+Tab')
    await expect(contactCount ? dialog.locator('a').last() : dialog.getByRole('button', { name: 'Close About' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Close About' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('End')
    await page.locator('#book-pages').dispatchEvent('wheel', { deltaX: 180, bubbles: true })
    await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden')
    const panel = (await page.locator('.about-panel').boundingBox())!
    expect(panel.x).toBeGreaterThanOrEqual(0)
    expect(panel.x + panel.width).toBeLessThanOrEqual(width)
    expect(panel.y + panel.height).toBeLessThanOrEqual(844)
    expect(Math.abs(panel.y + panel.height / 2 - 422)).toBeLessThan(2)
    expect(await page.locator('.about-panel').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBeTruthy()
    await page.screenshot({ path: `test-results/about-${width}.png`, fullPage: true })
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
    await trigger.click()
    await dialog.getByRole('button', { name: 'Close About' }).click()
    await expect(trigger).toBeFocused()
    await trigger.click()
    await page.mouse.click(3, 3)
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
    await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
    await page.getByRole('button', { name: 'All Works', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
    await page.locator('[data-index-artwork]').first().click()
    await expect(page.locator('.viewer-image')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog.getByRole('heading', { name: 'All works', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await page.getByRole('button', { name: 'Next page', exact: true }).click()
    await expect(page.locator('.book-shell')).not.toHaveAttribute('data-position', 'welcome')
  })
}

test('About uses a brief forward animation, cancels on reduced motion, and cleans up on unmount', async ({ page }) => {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options)
      if (this.matches('.about-panel')) animation.pause()
      return animation
    }
  })
  await page.goto('/tests/browser/lifecycle.html')
  await page.getByRole('button', { name: 'About Rachel' }).click()
  const timing = await page.locator('.about-panel').evaluate((element) => {
    const animation = element.getAnimations()[0]
    animation.pause()
    return animation.effect!.getTiming().duration
  })
  expect(timing).toBe(300)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => page.locator('.about-panel').evaluate((element) => element.getAnimations().length)).toBe(0)
  await page.evaluate(() => window.mountPortfolio(false))
  await expect(page.locator('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
  await page.evaluate(() => window.mountPortfolio(true))
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Rachel Jiang')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'About Rachel' })).toBeFocused()
})

test('configured About portrait, contact and résumé remain reachable with internally scrolling long copy', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  // Browser-only configuration exercises optional fields without publishing
  // test destinations or changing Rachel’s profile file.
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').find((entry) => entry.name.includes('/src/data/site.ts'))!.name
    const { site } = await import(url)
    Object.assign(site, {
      bio: `${site.bio} `.repeat(10),
      funFacts: ['First supplied fact.', 'Second supplied fact.', 'Third supplied fact.', 'This fourth fact stays hidden.'],
      portrait: { src: '/art/paintings/self%20portrait%20in%20gold.jpg', alt: 'Configured self-portrait' },
      email: 'profile@example.test', resumeUrl: '/test-resume.pdf',
    })
  })
  await page.getByRole('button', { name: 'About Rachel' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img', { name: 'Configured self-portrait' })).toBeVisible()
  await expect(dialog.getByRole('listitem')).toHaveCount(3)
  expect(await page.locator('.about-panel').evaluate((element) => element.scrollHeight > element.clientHeight)).toBeTruthy()
  const email = dialog.getByRole('link', { name: 'profile@example.test', exact: true })
  await expect(email).toHaveAttribute('href', 'mailto:profile@example.test')
  await expect(dialog.getByRole('button', { name: 'Close About' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(email).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('link', { name: 'View résumé' })).toBeFocused()
  await expect(dialog.getByRole('link', { name: 'View résumé' })).toBeInViewport()
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('button', { name: 'Close About' })).toBeFocused()
  await expect(dialog.getByRole('button', { name: 'Close About' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'About Rachel' })).toBeFocused()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
})
