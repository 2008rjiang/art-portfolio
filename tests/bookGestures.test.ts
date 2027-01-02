import assert from 'node:assert/strict'
import { test } from 'node:test'
import { swipeDirection, WheelTurnGate } from '../src/lib/bookGestures.ts'

const input = (deltaX: number, deltaY = 0, deltaMode = 0) => ({ deltaX, deltaY, deltaMode, ctrlKey: false, metaKey: false })

test('wheel inertia cannot retrigger after an animation finishes', () => {
  const gate = new WheelTurnGate()
  assert.equal(gate.consume(input(60, 2), 0, false, 600).direction, 1)
  for (let time = 40; time < 1600; time += 40) {
    assert.equal(gate.consume(input(25, 1), time, time < 720, 600).direction, undefined)
  }
  assert.equal(gate.consume(input(60), 1900, false, 600).direction, 1)
})

test('small deltas accumulate, units normalize, and boundaries do not re-arm a burst', () => {
  const gate = new WheelTurnGate()
  assert.equal(gate.consume(input(14), 0, false, 600).direction, undefined)
  assert.equal(gate.consume(input(20), 20, false, 600).direction, undefined)
  assert.equal(gate.consume(input(20), 40, false, 600).direction, 1)
  assert.equal(gate.consume(input(-10, 0, 1), 400, false, 600).direction, -1)
  assert.equal(gate.consume(input(-1, 0, 2), 800, false, 600).direction, -1)
  assert.equal(gate.consume(input(-100), 820, false, 600).direction, undefined)
})

test('vertical input, zoom, protected content, and busy requests do not turn', () => {
  const gate = new WheelTurnGate()
  assert.deepEqual(gate.consume(input(4, 70), 0, false, 600), { capture: false })
  assert.equal(gate.consume(input(100, 0), 100, false, 600).direction, undefined)
  assert.deepEqual(gate.consume({ ...input(100), ctrlKey: true }, 500, false, 600), { capture: false })
  assert.deepEqual(gate.consume({ ...input(100), metaKey: true }, 900, false, 600), { capture: false })
  gate.block(1000)
  assert.equal(gate.consume(input(100), 1100, false, 600).direction, undefined)
  assert.equal(gate.consume(input(100), 1500, true, 600).direction, undefined)
  assert.equal(gate.consume(input(100), 1600, false, 600).direction, undefined)
  assert.equal(gate.consume(input(100), 2000, false, 600).direction, 1)
})

test('phone swipes require distance, horizontal intent, and a short single gesture', () => {
  assert.equal(swipeDirection(-100, 4, 200), 1)
  assert.equal(swipeDirection(100, 4, 200), -1)
  assert.equal(swipeDirection(24, 0, 100), null)
  assert.equal(swipeDirection(60, 100, 100), null)
  assert.equal(swipeDirection(60, 45, 100), null)
  assert.equal(swipeDirection(100, 0, 900), null)
})
