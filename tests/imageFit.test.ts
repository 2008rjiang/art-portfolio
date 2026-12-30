import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fitImage } from '../src/lib/imageFit.ts'

test('portrait, square, landscape and panoramic images fit completely without changing proportions', () => {
  for (const [width, height] of [[500, 1000], [800, 800], [1200, 800], [3200, 400]]) {
    for (const [availableWidth, availableHeight] of [[650, 600], [300, 160]]) {
      const result = fitImage(width, height, availableWidth, availableHeight)
      assert.ok(result.width <= availableWidth && result.height <= availableHeight)
      assert.ok(Math.abs(result.width / result.height - width / height) < .000001)
      assert.ok(Math.abs(result.width - availableWidth) < .000001 || Math.abs(result.height - availableHeight) < .000001)
    }
  }
  assert.deepEqual(fitImage(800, 600, 0, 0), { width: 0, height: 0 })
})
