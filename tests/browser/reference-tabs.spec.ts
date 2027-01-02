import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { spreads } from '../../src/data/bookLayout'

const labels = ['Home', 'Paintings', 'Sketches', 'All Works']
const tab = (page: Page, name: string) => page.locator('.book-tabs').getByRole('button', { name, exact: true })

for (const [width, height] of [[1920, 920], [1440, 900], [1366, 768], [1280, 900], [1024, 900], [800, 900]]) {
  test(`reference divider labels stay exposed, attached and layered at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const tabs = page.locator('.book-tab')
    await expect(tabs).toHaveText(labels)
    const frame = (await page.locator('.book-frame').boundingBox())!
    const roots: number[] = [], depths: number[] = []
    let previousBottom = 0
    for (const button of await tabs.all()) {
      await expect(button).toHaveCSS('writing-mode', 'horizontal-tb')
      const faceStyle = await button.locator('.book-tab-label').evaluate((element) => {
        const style = getComputedStyle(element)
        return { size: parseFloat(style.fontSize), weight: Number(style.fontWeight), radius: parseFloat(style.borderTopRightRadius) }
      })
      expect(faceStyle.size).toBeGreaterThanOrEqual(16)
      expect(faceStyle.size).toBeLessThanOrEqual(20)
      expect(faceStyle.weight).toBeLessThanOrEqual(500)
      expect(faceStyle.radius).toBeGreaterThanOrEqual(8)
      expect(faceStyle.radius).toBeLessThanOrEqual(10)
      const box = (await button.boundingBox())!
      const root = (await button.locator('.book-tab-root').boundingBox())!
      const label = (await button.locator('.book-tab-label').boundingBox())!
      expect(box.y).toBeGreaterThan(previousBottom)
      expect(label.height).toBeGreaterThanOrEqual(60)
      expect(label.height).toBeLessThanOrEqual(85)
      expect(label.width).toBeGreaterThanOrEqual(width >= 1366 ? 130 : 90)
      expect(label.width).toBeLessThanOrEqual(170)
      expect(label.x).toBeGreaterThan(frame.x + frame.width)
      expect(label.x + label.width + 8).toBeLessThanOrEqual(width)
      expect(root.x).toBeLessThan(frame.x + frame.width - 10)
      expect(root.x + root.width).toBeGreaterThan(label.x)
      expect(await page.locator('.book-frame').evaluate((element, point) => element.contains(document.elementFromPoint(point.x, point.y)), { x: frame.x + frame.width - 8, y: root.y + root.height / 2 })).toBeTruthy()
      expect(await button.evaluate((element) => {
        const label = element.querySelector('.book-tab-label')!.getBoundingClientRect()
        return element.contains(document.elementFromPoint(label.x + label.width / 2, label.y + label.height / 2))
      })).toBeTruthy()
      depths.push(await button.evaluate((element) => Number(getComputedStyle(element).zIndex)))
      roots.push(root.x)
      previousBottom = box.y + box.height
    }
    expect(depths).toEqual([...depths].sort((a, b) => a - b))
    expect(new Set(depths).size).toBe(4)
    expect(roots.at(-1)! - roots[0]).toBeGreaterThanOrEqual(5)
    expect(roots.at(-1)! - roots[0]).toBeLessThanOrEqual(8)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(height)
    await expect(page.locator('.page-counter')).toHaveText(`Spread 1 of ${spreads.length}`)
    for (const image of await page.locator('.book-surface .asset-image').all()) await expect(image).toHaveAttribute('data-image-state', 'loaded')
    await page.screenshot({ path: `test-results/reference-tabs-${width}.png` })
  })
}

test('reference tabs lift, focus, preserve gallery returns and stay below both overlays', async ({ page }) => {
  await page.goto('/')
  const home = tab(page, 'Home'), rest = (await home.boundingBox())!
  await home.hover()
  await expect.poll(async () => (await home.boundingBox())!.x - rest.x).toBeGreaterThan(2)
  await page.mouse.move(0, 0)
  await tab(page, 'Paintings').focus()
  await page.keyboard.press('Shift+Tab')
  await expect(home).toBeFocused()
  expect(await home.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await tab(page, 'Paintings').click()
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await expect(tab(page, 'Paintings')).toHaveAttribute('aria-current', 'page')
  const anchor = await page.locator('.book-shell').getAttribute('data-position')
  const allWorks = tab(page, 'All Works')
  const allBox = (await allWorks.locator('.book-tab-label').boundingBox())!
  const overlayCoversTab = () => page.getByRole('dialog').evaluate((dialog, point) => dialog.contains(document.elementFromPoint(point.x, point.y)), { x: allBox.x + allBox.width / 2, y: allBox.y + allBox.height / 2 })
  await allWorks.click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('All works')
  expect(new URL(page.url()).searchParams.get('view')).toBe('all-works')
  await expect(page.locator('.book-tab[aria-current]')).toHaveText('All Works')
  expect(await overlayCoversTab()).toBeTruthy()
  await page.keyboard.press('Escape')
  await expect(allWorks).toBeFocused()
  await expect(page.locator('.book-shell')).toHaveAttribute('data-position', anchor!)
  expect(new URL(page.url()).searchParams.get('view')).toBe('paintings')
  await page.locator('.book-surface [data-book-artwork]').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await overlayCoversTab()).toBeTruthy()
  await page.keyboard.press('Escape')
  await expect(tab(page, 'Paintings')).toHaveAttribute('aria-current', 'page')
  await tab(page, 'Sketches').click()
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  expect(new URL(page.url()).searchParams.get('view')).toBe('sketches')
  await expect(page.locator('.book-tab')).toHaveCount(4)
})

test('divider roots and labels stay anchored through forward, backward, section and progress turns', async ({ page }) => {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options)
      if (this.matches('.turn-leaf, .turn-shading')) animation.pause()
      return animation
    }
  })
  await page.goto('/')
  const geometry = () => page.locator('.book-tabs').evaluate((element) => [element, ...element.querySelectorAll('.book-tab-root, .book-tab-label')].map((item) => {
    const { x, y, width, height } = item.getBoundingClientRect()
    return { x, y, width, height }
  }))
  const before = await geometry()
  const actions = [
    async () => page.getByRole('button', { name: 'Next page', exact: true }).click(),
    async () => page.getByRole('button', { name: 'Previous page', exact: true }).click(),
    async () => { await tab(page, 'Sketches').focus(); await page.keyboard.press('Enter') },
    async () => page.getByRole('group', { name: 'Notebook spreads' }).getByRole('button').nth(2).click(),
  ]
  for (const [index, action] of actions.entries()) {
    await action()
    await expect(page.locator('.turn-leaf').first()).toBeAttached()
    await page.locator('.book-turn-viewport').evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => { animation.currentTime = 330 }))
    expect(await geometry()).toEqual(before)
    await page.screenshot({ path: `test-results/reference-tabs-turn-${index + 1}.png` })
    await page.locator('.book-turn-viewport').evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => animation.finish()))
    await expect(page.locator('#book-pages')).toHaveAttribute('data-turning', 'false')
  }
})
