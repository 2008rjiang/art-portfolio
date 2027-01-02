import { expect, test } from '@playwright/test'

declare global {
  interface Window {
    mountPortfolio: (mounted: boolean) => void
    engineProbe: () => { bookListeners: number; keyboardListeners: number; observers: number; activeAnimations: number }
  }
}

test('StrictMode mounts, repeated remounts and mid-turn unmount release owned resources', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    const listeners = new Map<EventTarget, Set<EventListenerOrEventListenerObject>>()
    const keyboard = new Set<EventListenerOrEventListenerObject>()
    const add = EventTarget.prototype.addEventListener
    const remove = EventTarget.prototype.removeEventListener
    EventTarget.prototype.addEventListener = function (type, fn, options) {
      if (fn && this instanceof Element && this.id === 'book-pages') {
        if (!listeners.has(this)) listeners.set(this, new Set())
        listeners.get(this)!.add(fn)
      }
      if (fn && this === window && type === 'keydown') keyboard.add(fn)
      return add.call(this, type, fn, options)
    }
    EventTarget.prototype.removeEventListener = function (type, fn, options) {
      if (fn) listeners.get(this)?.delete(fn)
      if (fn && this === window && type === 'keydown') keyboard.delete(fn)
      return remove.call(this, type, fn, options)
    }
    const observers = new Set<ResizeObserver>()
    const NativeObserver = window.ResizeObserver
    window.ResizeObserver = class extends NativeObserver {
      observe(target: Element, options?: ResizeObserverOptions) {
        if (target.classList.contains('book-pages')) observers.add(this)
        super.observe(target, options)
      }
      disconnect() { observers.delete(this); super.disconnect() }
    }
    const animations: Animation[] = []
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options)
      if (this.matches('.turn-leaf, .turn-shading')) animations.push(animation)
      return animation
    }
    window.engineProbe = () => ({
      bookListeners: [...listeners.values()].reduce((total, items) => total + items.size, 0),
      keyboardListeners: keyboard.size,
      observers: observers.size,
      activeAnimations: animations.filter((animation) => animation.playState === 'running' || animation.playState === 'paused').length,
    })
  })
  await page.goto('/tests/browser/lifecycle.html')
  for (let index = 0; index < 3; index++) {
    await expect.poll(() => page.evaluate(() => window.engineProbe())).toEqual({ bookListeners: 5, keyboardListeners: 1, observers: 1, activeAnimations: 0 })
    await page.getByRole('button', { name: 'Sketches', exact: true }).click()
    await expect(page.locator('.turn-leaf').first()).toBeAttached()
    await page.locator('.book-turn-viewport').evaluate((viewport) => viewport.getAnimations({ subtree: true }).forEach((animation) => animation.pause()))
    await page.evaluate(() => window.mountPortfolio(false))
    await expect(page.locator('#book-pages')).toHaveCount(0)
    await expect.poll(() => page.evaluate(() => window.engineProbe())).toEqual({ bookListeners: 0, keyboardListeners: 0, observers: 0, activeAnimations: 0 })
    await page.evaluate(() => window.mountPortfolio(true))
    await expect(page.locator('.book-shell')).toHaveAttribute('data-position', 'welcome')
  }
  expect(errors).toEqual([])
})
