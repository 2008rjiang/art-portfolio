import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { pages, spreads } from '../../src/data/bookLayout'

const firstDrawing = pages.find((page) => page.section === 'sketches')!.id
const drawingIndex = spreads.findIndex((spread) => spread.section === 'sketches')
const position = (page: Page) => page.locator('.book-shell')
const viewport = (page: Page) => page.locator('.book-turn-viewport')

async function pauseTurns(page: Page) {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options)
      if (this.matches('.turn-leaf, .turn-shading')) animation.pause()
      return animation
    }
  })
}

async function finish(page: Page) {
  await viewport(page).evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => animation.finish()))
  await expect(page.locator('#book-pages')).toHaveAttribute('data-turning', 'false')
}

for (const [width, height] of [[1440, 900], [1366, 768], [800, 900], [390, 844], [320, 740]]) {
  test(`Home shares the notebook tabs with usable geometry and keyboard focus at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const tabs = page.getByRole('navigation', { name: 'Notebook sections' })
    await expect(tabs.getByRole('button')).toHaveText(['Home', 'Paintings', 'Sketches', 'All Works'])
    await expect(page.locator('.desk-header button')).toHaveCount(0)
    await expect(tabs.getByRole('button', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page')
    let previousBottom = 0
    for (const tab of await tabs.getByRole('button').all()) {
      await expect(tab).toHaveCSS('writing-mode', width > 760 ? 'horizontal-tb' : 'vertical-rl')
      await expect(tab).toBeInViewport()
      const box = (await tab.boundingBox())!
      expect(box.y).toBeGreaterThan(previousBottom)
      expect(box.width).toBeGreaterThanOrEqual(32)
      expect(box.height).toBeGreaterThanOrEqual(width > 760 ? 60 : 72)
      const label = await tab.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element.querySelector('.book-tab-label')!)
        const rect = range.getBoundingClientRect()
        return { width: rect.width, height: rect.height }
      })
      expect(label.width).toBeLessThanOrEqual(box.width - 4)
      expect(label.height).toBeLessThanOrEqual(box.height - 4)
      expect(await tab.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
      })).toBeTruthy()
      previousBottom = box.y + box.height
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await tabs.getByRole('button', { name: 'Sketches', exact: true }).click()
    await expect(position(page)).toHaveAttribute('data-position', firstDrawing)
    const home = tabs.getByRole('button', { name: 'Home', exact: true })
    await tabs.getByRole('button', { name: 'Paintings', exact: true }).focus()
    await page.keyboard.press('Shift+Tab')
    await expect(home).toBeFocused()
    expect(await home.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')
    await page.keyboard.press('Enter')
    await expect(position(page)).toHaveAttribute('data-position', 'welcome')
    await expect(home).toHaveAttribute('aria-current', 'page')
    await expect(tabs.locator('[aria-current]')).toHaveCount(1)
    await page.screenshot({ path: `test-results/notebook-tabs-${width}.png` })
  })
}

test('section jumps fan real consecutive sheets in both directions and confirm only the destination', async ({ page }) => {
  await pauseTurns(page)
  await page.goto('/')
  const ribbon = await page.locator('.book-ribbon').boundingBox()
  const tabs = await page.locator('.book-tabs').boundingBox()
  await page.getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(page.locator('.turn-leaf')).toHaveCount(drawingIndex)
  await expect(page.locator('#book-pages')).toHaveAttribute('data-turn-distance', String(drawingIndex))
  const pairs = await page.locator('.turn-leaf').evaluateAll((leaves) => leaves.map((leaf) => [
    leaf.querySelector('.turn-front .book-page')?.getAttribute('data-page-id'),
    leaf.querySelector('.turn-back .book-page')?.getAttribute('data-page-id'),
  ]))
  expect(pairs).toEqual(spreads.slice(0, drawingIndex).map((spread, index) => [spread.pages[1].id, spreads[index + 1].pages[0].id]))
  await viewport(page).evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => { animation.currentTime = 430 }))
  const transforms = await page.locator('.turn-leaf').evaluateAll((leaves) => leaves.map((leaf) => getComputedStyle(leaf).transform))
  expect(new Set(transforms).size).toBe(drawingIndex)
  expect(await page.locator('.book-ribbon').boundingBox()).toEqual(ribbon)
  expect(await page.locator('.book-tabs').boundingBox()).toEqual(tabs)
  await page.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await expect(page.locator('.page-counter')).toHaveText(`Spread 1 of ${spreads.length}`)
  await page.screenshot({ path: 'test-results/multiple-sheets-forward.png' })
  await page.locator('.turn-leaf').evaluateAll((leaves) => leaves.slice(0, -1).forEach((leaf) => leaf.getAnimations().forEach((animation) => animation.finish())))
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await finish(page)
  await expect(position(page)).toHaveAttribute('data-position', firstDrawing)
  await page.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(page.locator('.turn-backward')).toHaveCount(drawingIndex)
  expect(await page.locator('.turn-leaf').evaluateAll((leaves) => leaves.map((leaf) => [
    leaf.querySelector('.turn-front .book-page')?.getAttribute('data-page-id'),
    leaf.querySelector('.turn-back .book-page')?.getAttribute('data-page-id'),
  ]))).toEqual(Array.from({ length: drawingIndex }, (_, index) => [spreads[drawingIndex - index].pages[0].id, spreads[drawingIndex - index - 1].pages[1].id]))
  await viewport(page).evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => { animation.currentTime = 520 }))
  await page.screenshot({ path: 'test-results/multiple-sheets-backward.png' })
  await finish(page)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  expect(await page.evaluate(() => document.getAnimations().filter((animation) => !(animation instanceof CSSTransition)).length)).toBe(0)
})

test('arrows keep one sheet while progress and keyboard jumps show the crossed distance', async ({ page }) => {
  await pauseTurns(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Next page', exact: true }).click()
  await expect(page.locator('.turn-leaf')).toHaveCount(1)
  expect(await page.locator('.turn-leaf').evaluate((leaf) => leaf.getAnimations()[0].effect!.getTiming().duration)).toBe(720)
  await finish(page)
  const segments = page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button')
  await segments.last().click()
  await expect(page.locator('.turn-leaf')).toHaveCount(spreads.length - 2)
  await expect(segments.last()).toBeDisabled()
  await finish(page)
  await page.locator('#sketchbook').focus()
  await page.keyboard.press('Home')
  await expect(page.locator('.turn-leaf')).toHaveCount(spreads.length - 1)
  await finish(page)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
})

test('multiple sheets cancel together for overlays and resizing; phone jumps stay bounded and honor reduced motion', async ({ page }) => {
  await pauseTurns(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(page.locator('.turn-leaf')).toHaveCount(drawingIndex)
  await page.getByRole('button', { name: 'All Works', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Sketches', exact: true }).click()
  await expect(page.locator('.turn-leaf')).toHaveCount(drawingIndex)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await page.locator('#sketchbook').focus()
  await page.keyboard.press('End')
  await expect(page.locator('.turn-leaf')).toHaveCount(5)
  await expect(page.locator('#book-pages')).toHaveAttribute('data-turn-distance', String(pages.length - 1))
  expect(await page.locator('.turn-leaf').last().evaluate((leaf) => leaf.getAnimations()[0].effect!.getComputedTiming().endTime)).toBeLessThanOrEqual(1100)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await expect(position(page)).toHaveAttribute('data-position', pages.at(-1)!.id)
  await page.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})
