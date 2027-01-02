import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { featuredArtworkIds, spreads } from '../../src/data/bookLayout'

const settled = (page: Page) => expect(page.locator('#book-pages')).toHaveAttribute('data-turning', 'false')
async function freeze(page: Page, time: number) {
  await page.locator('.book-turn-viewport').evaluate((element, time) => {
    for (const animation of element.getAnimations({ subtree: true })) { animation.pause(); animation.currentTime = time }
  }, time)
}
async function finish(page: Page) {
  await page.locator('.book-turn-viewport').evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => animation.finish()))
  await settled(page)
}

for (const width of [1440, 390, 320]) {
  test(`layered homepage pocket keeps both labels clear and lifts with mouse and keyboard at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('.welcome-backing, .tracing-sheet, .welcome-note.graph-paper')).toHaveCount(3)
    await expect(page.locator('.section-cards')).toHaveCount(0)
    const ids = await page.locator('.book-surface [data-book-artwork]').evaluateAll((elements) => elements.map((element) => (element as HTMLElement).dataset.artworkId))
    if (width > 760) expect(ids).toEqual([...featuredArtworkIds])
    const card = page.getByRole('button', { name: 'About Rachel' })
    const rest = (await card.boundingBox())!
    const front = (await page.locator('.bio-pocket-front').boundingBox())!
    const cat = (await page.locator('.cat-doodle').boundingBox())!
    for (const label of [card.locator('strong'), card.locator(':scope > span:last-child')]) {
      const box = (await label.boundingBox())!
      expect(box.y + box.height).toBeLessThan(front.y)
      expect(box.y + box.height).toBeLessThan(cat.y)
      expect(await label.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return element.closest('button')!.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
      })).toBeTruthy()
    }
    await expect(card).toContainText('Bio, fun facts & contact')
    await card.hover()
    expect((await card.boundingBox())!.y).toBeLessThan(rest.y - 7)
    await page.mouse.move(0, 0)
    await page.getByRole('button', { name: 'All works', exact: true }).focus()
    await page.keyboard.press('Tab')
    await expect(card).toBeFocused()
    expect((await card.boundingBox())!.y).toBeLessThan(rest.y - 7)
    expect(await card.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toHaveAccessibleName('Rachel Jiang')
    await page.keyboard.press('Escape')
    await expect(card).toBeFocused()
    await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
    await page.screenshot({ path: `test-results/pocket-${width}.png`, fullPage: true })
  })
}

test('stationary bookmark has consistent depth through forward/backward, section and progress turns', async ({ page }) => {
  await page.goto('/')
  const ribbon = page.locator('.book-ribbon')
  const original = await ribbon.boundingBox()
  for (const [name, target, time] of [
    ['forward', 'Next page', 60],
    ['backward', 'Previous page', 600],
    ['section', 'Drawings', 60],
    ['progress', `Go to spread 2 of ${spreads.length}:`, 600],
  ] as const) {
    await page.getByRole('button', { name: target, exact: !target.startsWith('Go to') }).click()
    await freeze(page, time)
    expect(await ribbon.boundingBox()).toEqual(original)
    const depth = await ribbon.evaluate((element) => {
      const paper = element.parentElement!
      const moving = paper.querySelector<HTMLElement>('.book-turn-viewport')!
      return {
        parent: paper.className,
        ribbonDepth: Number(getComputedStyle(element).zIndex),
        surfaceDepth: Number(getComputedStyle(paper.querySelector('.book-surface')!).zIndex),
        movingDepth: Number(getComputedStyle(moving).zIndex),
        opacity: getComputedStyle(element).opacity,
        visibility: getComputedStyle(element).visibility,
        clipping: getComputedStyle(paper).overflow,
        outside: element.getBoundingClientRect().top < moving.getBoundingClientRect().top,
      }
    })
    expect(depth.parent).toBe('book-pages')
    expect(depth.ribbonDepth).toBeGreaterThan(depth.surfaceDepth)
    expect(depth.ribbonDepth).toBeLessThan(depth.movingDepth)
    expect(depth.opacity).toBe('1')
    expect(depth.visibility).toBe('visible')
    expect(depth.clipping).toBe('visible')
    expect(depth.outside).toBeTruthy()
    // Probe the actual painted order at the cord's midpoint, temporarily
    // enabling hit testing on decorative layers. Always restore their styles.
    const coveredByPaper = await page.evaluate(() => {
      const ribbon = document.querySelector<HTMLElement>('.book-ribbon')!
      const viewport = document.querySelector<HTMLElement>('.book-turn-viewport')!
      const elements = [ribbon, viewport, ...Array.from(viewport.querySelectorAll<HTMLElement>('*'))]
      const previous = elements.map((element) => element.style.pointerEvents)
      const leaves = Array.from(viewport.querySelectorAll<HTMLElement>('.turn-leaf'))
      const wasInert = leaves.map((leaf) => leaf.inert)
      try {
        leaves.forEach((leaf) => { leaf.inert = false })
        elements.forEach((element) => { element.style.pointerEvents = 'auto' })
        const box = ribbon.getBoundingClientRect()
        const hits = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2)
        const sheetIndex = hits.findIndex((element) => Boolean(element.closest('.turn-face')))
        return sheetIndex >= 0 && sheetIndex < hits.indexOf(ribbon)
      } finally {
        leaves.forEach((leaf, index) => { leaf.inert = wasInert[index] })
        elements.forEach((element, index) => { element.style.pointerEvents = previous[index] })
      }
    })
    expect(coveredByPaper).toBeTruthy()
    await page.screenshot({ path: `test-results/bookmark-${name}.png` })
    await finish(page)
    expect(await ribbon.boundingBox()).toEqual(original)
  }
  await page.getByRole('button', { name: 'Paintings', exact: true }).focus()
  await page.keyboard.press('Enter')
  await settled(page)
  const tab = page.getByRole('button', { name: 'Paintings', exact: true })
  await expect(tab).toHaveAttribute('aria-current', 'page')
  expect(await tab.evaluate((element) => getComputedStyle(element, '::after').content)).toBe('none')
  expect(await tab.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')
})

for (const width of [1440, 1024, 390, 320]) {
  test(`All works has consistent natural-ratio spacing across filters and incomplete rows at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.getByRole('button', { name: 'All works', exact: true }).click()
    const dialog = page.getByRole('dialog')
    for (const section of ['All', 'Paintings', 'Drawings', 'Filtered']) {
      if (section === 'Filtered') {
        await dialog.getByRole('button', { name: 'All', exact: true }).click()
        await dialog.getByRole('combobox', { name: 'Year', exact: true }).selectOption('2024')
      } else await dialog.getByRole('button', { name: section, exact: true }).click()
      await expect.poll(() => page.locator('.collection-grid > li').evaluateAll((items) => items.every((item) => (item as HTMLElement).style.gridRowEnd.startsWith('span')))).toBeTruthy()
      const geometry = await page.locator('.collection-grid').evaluate((grid) => {
        const gap = parseFloat(getComputedStyle(grid).getPropertyValue('--gallery-gap'))
        const items = Array.from(grid.querySelectorAll<HTMLButtonElement>('.collection-entry')).map((card) => {
          const image = card.querySelector('img')!, caption = card.querySelector('.collection-caption')!
          const box = card.getBoundingClientRect(), img = image.getBoundingClientRect(), cap = caption.getBoundingClientRect()
          const style = getComputedStyle(image)
          return {
            x: box.x, y: box.y, width: box.width, bottom: box.bottom,
            captionGap: cap.y - img.bottom,
            ratio: (image.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)) / (image.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)),
            originalRatio: Number(image.getAttribute('width')) / Number(image.getAttribute('height')),
          }
        })
        return { gap, items }
      })
      const columns = new Map<number, typeof geometry.items>()
      for (const item of geometry.items) {
        const key = Math.round(item.x)
        columns.set(key, [...(columns.get(key) ?? []), item])
        expect(item.captionGap).toBeCloseTo(8, 0)
        expect(item.ratio).toBeCloseTo(item.originalRatio, 1)
      }
      const columnStarts = [...columns.values()].map((items) => items[0]).sort((a, b) => a.x - b.x)
      for (let index = 1; index < columnStarts.length; index++) expect(columnStarts[index].x - columnStarts[index - 1].x - columnStarts[index - 1].width).toBeCloseTo(geometry.gap, 0)
      for (const items of columns.values()) {
        items.sort((a, b) => a.y - b.y)
        for (let index = 1; index < items.length; index++) {
          const space = items[index].y - items[index - 1].bottom
          expect(space).toBeGreaterThanOrEqual(geometry.gap - .1)
          expect(space).toBeLessThan(geometry.gap + 1.1)
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({ path: `test-results/gallery-spacing-${width}-${section}.png`, fullPage: true })
    }
    await page.locator('[data-index-artwork]').first().click()
    await expect(page.locator('.viewer-image')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog.getByRole('combobox', { name: 'Year', exact: true })).toHaveValue('2024')
  })
}
