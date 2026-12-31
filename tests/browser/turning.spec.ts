import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { pages, spreads } from '../../src/data/bookLayout'

const firstDrawing = pages.find((page) => page.section === 'sketches')!.id

const book = (page: Page) => page.locator('#book-pages')
const position = (page: Page) => page.locator('.book-shell')
const settled = (page: Page) => expect(book(page)).toHaveAttribute('data-turning', 'false')
async function finish(page: Page) {
  await page.locator('.turn-leaf').evaluate((leaf) => leaf.getAnimations().forEach((animation) => animation.finish()))
  await settled(page)
}
async function freeze(page: Page, time = 260) {
  await expect(page.locator('.turn-leaf')).toBeAttached()
  await page.locator('.turn-leaf').evaluate((leaf, value) => {
    for (const animation of leaf.getAnimations({ subtree: true })) {
      animation.pause()
      animation.currentTime = value
    }
  }, time)
}
async function wheel(page: Page, deltaX: number, deltaY = 0, target = '#book-pages', ctrlKey = false) {
  return page.locator(target).evaluate((element, input) => element.dispatchEvent(new WheelEvent('wheel', { ...input, bubbles: true, cancelable: true })), { deltaX, deltaY, ctrlKey })
}

for (const [width, height] of [[1920, 920], [1440, 900], [1366, 768], [390, 844]]) {
  test(`book, tabs and navigation fit ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    for (const section of ['Home', 'Paintings', 'Drawings']) {
      await page.getByRole('button', { name: section, exact: true }).click()
      await settled(page)
      const size = await page.evaluate(() => ({ height: document.documentElement.scrollHeight, width: document.documentElement.scrollWidth, overflow: getComputedStyle(document.body).overflow }))
      expect(size.height).toBeLessThanOrEqual(height)
      expect(size.width).toBeLessThanOrEqual(width)
      expect(size.overflow).not.toBe('hidden')
      for (const selector of ['.book-shell', '.book-tabs', '.reading-controls']) {
        const rect = await page.locator(selector).boundingBox()
        expect(rect).not.toBeNull()
        expect(rect!.y).toBeGreaterThanOrEqual(0)
        expect(rect!.y + rect!.height).toBeLessThanOrEqual(height)
        expect(rect!.x + rect!.width).toBeLessThanOrEqual(width)
      }
      if (width > 760 && section !== 'Home') {
        await expect(page.locator('.primary-heading')).toHaveCount(1)
        await expect(page.locator('.context-heading')).toHaveCount(1)
        await expect(page.locator('.margin-note')).toHaveCount(0)
        await expect(page.getByRole('button', { name: section, exact: true })).toHaveAttribute('aria-current', 'page')
      }
      await page.screenshot({ path: `test-results/m2-${section.toLowerCase()}-${width}.png`, fullPage: true })
    }
  })
}

test('short windows retain readable proportions and allow ordinary vertical scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 560 })
  await page.goto('/')
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(560)
  expect((await position(page).boundingBox())!.width).toBeGreaterThan(800)
  await page.getByRole('button', { name: 'Next page' }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('button', { name: 'Next page' })).toBeInViewport()
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
})

test('forward/back faces are paired correctly and cover, hinge and tabs remain anchored', async ({ page }) => {
  await page.goto('/')
  const before = await book(page).boundingBox()
  const tabs = await page.locator('.book-tabs').boundingBox()
  const spine = await page.locator('.book-binding').boundingBox()
  await page.getByRole('button', { name: 'Next page' }).click()
  await freeze(page)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await expect(page.locator('.page-counter')).toHaveText(`Spread 1 of ${spreads.length}`)
  await expect(page.locator('.turn-front .book-page')).toHaveAttribute('data-page-id', 'collected')
  await expect(page.locator('.turn-back .book-page')).toHaveAttribute('data-page-id', 'fleeting-eternity')
  expect(await page.locator('.turn-leaf').evaluate((element) => getComputedStyle(element).transform)).toContain('matrix3d')
  expect(await book(page).boundingBox()).toEqual(before)
  expect(await page.locator('.book-tabs').boundingBox()).toEqual(tabs)
  expect(await page.locator('.book-binding').boundingBox()).toEqual(spine)
  await page.screenshot({ path: 'test-results/m2-forward-turn.png' })
  await freeze(page, 510)
  await page.screenshot({ path: 'test-results/m2-back-face.png' })
  await finish(page)
  await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
  await expect(page.locator('.page-counter')).toHaveText(`Spread 2 of ${spreads.length}`)
  await page.getByRole('button', { name: 'Previous page' }).click()
  await freeze(page)
  await expect(page.locator('.turn-front .book-page')).toHaveAttribute('data-page-id', 'fleeting-eternity')
  await expect(page.locator('.turn-back .book-page')).toHaveAttribute('data-page-id', 'collected')
  await finish(page)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
})

test('busy navigation drops repeated keyboard and section requests without a queue', async ({ page }) => {
  await page.goto('/')
  await page.locator('#sketchbook').focus()
  await page.keyboard.press('ArrowRight')
  await freeze(page)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('End')
  await page.getByRole('button', { name: 'Drawings', exact: true }).click()
  await page.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await finish(page)
  await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await page.getByRole('button', { name: 'Drawings', exact: true }).click()
  await expect(position(page)).toHaveAttribute('data-position', firstDrawing)
})

test('a horizontal wheel burst plus inertia produces one turn; a new burst can turn back', async ({ page }) => {
  await page.goto('/')
  const box = await book(page).boundingBox()
  await page.mouse.move(box!.x + box!.width * .8, box!.y + box!.height * .4)
  await page.mouse.wheel(120, 2)
  await page.locator('#book-pages').evaluate(async (element) => {
    for (let index = 0; index < 28; index++) {
      element.dispatchEvent(new WheelEvent('wheel', { deltaX: 22, deltaY: 1, bubbles: true, cancelable: true }))
      await new Promise((resolve) => setTimeout(resolve, 40))
    }
  })
  await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
  await settled(page)
  // A deliberate quiet gap defines a new gesture, independent of animation time.
  await page.waitForTimeout(300)
  await wheel(page, -120)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
})

test('vertical wheels, zoom, artwork taps, contact and text selection keep their native behavior', async ({ page }) => {
  await page.goto('/')
  expect(await wheel(page, 2, 120)).toBeTruthy()
  expect(await wheel(page, 120, 0, '#book-pages', true)).toBeTruthy()
  expect(await wheel(page, 120, 0, '.about-card')).toBeTruthy()
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await page.getByRole('button', { name: 'Paintings', exact: true }).click()
  await settled(page)
  await page.locator('.artwork img').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
  await page.locator('.artwork-title').first().evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
  })
  expect(await wheel(page, 120)).toBeTruthy()
  await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
})

test('resizing mid-turn cancels the pending request and retains the confirmed anchor', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Next page' }).click()
  await freeze(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await settled(page)
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  await expect(page.locator('.book-page')).toHaveCount(1)
  // Hover transitions on persistent controls may still run after a resize.
  expect(await page.evaluate(() => document.getAnimations().filter((animation) => !(animation instanceof CSSTransition)).length)).toBe(0)
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(position(page)).toHaveAttribute('data-position', 'collected')
  await page.setViewportSize({ width: 1440, height: 900 })
  await settled(page)
  await expect(position(page)).toHaveAttribute('data-position', 'collected')
  await expect(page.locator('.book-page')).toHaveCount(2)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(position(page)).toHaveAttribute('data-position', 'collected')
})

test('reduced motion is immediate, including a preference change during a turn', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Next page' }).click()
  await freeze(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await settled(page)
  await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
  await page.getByRole('button', { name: 'Drawings', exact: true }).click()
  await expect(position(page)).toHaveAttribute('data-position', firstDrawing)
  await expect(page.locator('.turn-leaf')).toHaveCount(0)
  await page.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(position(page)).toHaveAttribute('data-position', 'welcome')
})

test.describe('single-owner phone touches', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  async function swipe(page: Page, x1: number, y1: number, x2: number, y2: number) {
    // CDP sends touches immediately, unlike locator actions: wait for React's
    // first commit / completed turn before starting a deliberate gesture.
    await settled(page)
    // Complete the initial paper-texture paint before timing a short swipe.
    // A cold compositor frame can otherwise look like a >700ms held touch.
    await page.screenshot({ animations: 'allow' })
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] })
    for (let index = 1; index <= 6; index++) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * index / 6, y: y1 + (y2 - y1) * index / 6 }] })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await session.detach()
  }
  test('sideways swipes advance one page, reverse, and artwork taps do not turn', async ({ page }) => {
    await page.goto('/')
    await swipe(page, 290, 280, 80, 285)
    await expect(position(page)).toHaveAttribute('data-position', 'collected')
    await expect(page.locator('.page-counter')).toHaveText(`02 / ${pages.length}`)
    await swipe(page, 80, 280, 290, 285)
    await expect(position(page)).toHaveAttribute('data-position', 'welcome')
    await page.getByRole('button', { name: 'Paintings', exact: true }).tap()
    await settled(page)
    await page.locator('.artwork img').tap()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(position(page)).toHaveAttribute('data-position', 'fleeting-eternity')
    await swipe(page, 285, 340, 90, 342)
    await expect(position(page)).toHaveAttribute('data-position', 'colorful-abstract')
    await expect(page.locator('.page-counter')).toHaveText(`04 / ${pages.length}`)
  })
  test('vertical touches and a swipe starting on contact do not turn', async ({ page }) => {
    await page.goto('/')
    await swipe(page, 260, 230, 255, 350)
    await expect(position(page)).toHaveAttribute('data-position', 'welcome')
    const contact = await page.locator('.about-card').boundingBox()
    await swipe(page, contact!.x + contact!.width - 10, contact!.y + 15, contact!.x + 10, contact!.y + 17)
    await expect(position(page)).toHaveAttribute('data-position', 'welcome')
  })
})
