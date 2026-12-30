import assert from 'node:assert/strict'
import { test } from 'node:test'
import { overlayReducer } from '../src/lib/overlayState.ts'
import type { OverlayState } from '../src/lib/overlayState.ts'

test('closing index details restores the exact collection context through artwork navigation', () => {
  let state: OverlayState = { view: 'collection', context: { filters: { section: 'paintings', year: 2024 }, scrollTop: 0 } }
  state = overlayReducer(state, { type: 'open-index-artwork', artworkId: 'a', order: ['a', 'b'], scrollTop: 412 })
  state = overlayReducer(state, { type: 'step', direction: 1 })
  state = overlayReducer(state, { type: 'close' })
  assert.deepEqual(state, { view: 'collection', context: { filters: { section: 'paintings', year: 2024 }, scrollTop: 412, focusArtworkId: 'a' } })
})

test('book details and back-to-book close completely; previous/next stop at boundaries', () => {
  const initial: OverlayState = { view: 'closed' }
  let state = overlayReducer(initial, { type: 'open-book-artwork', artworkId: 'a', order: ['a', 'b'] })
  assert.deepEqual(overlayReducer(state, { type: 'step', direction: -1 }), state)
  state = overlayReducer(state, { type: 'step', direction: 1 })
  assert.deepEqual(overlayReducer(state, { type: 'step', direction: 1 }), state)
  assert.deepEqual(overlayReducer(state, { type: 'close' }), initial)
  const indexDetail: OverlayState = { view: 'detail', artworkId: 'a', order: ['a'], returnTo: { view: 'collection', context: { filters: { section: 'all', year: 'all' }, scrollTop: 99 } } }
  assert.deepEqual(overlayReducer(indexDetail, { type: 'back-to-book' }), initial)
  assert.deepEqual(overlayReducer(initial, { type: 'open-book-artwork', artworkId: 'c', order: ['a'] }), initial)
})

test('filter changes reset collection scroll and do not mutate an active detail order', () => {
  const collection = overlayReducer({ view: 'closed' }, { type: 'collection' })
  assert.deepEqual(overlayReducer(collection, { type: 'filter', filters: { section: 'sketches', year: 'all' } }), { view: 'collection', context: { filters: { section: 'sketches', year: 'all' }, scrollTop: 0 } })
  const detail = overlayReducer(collection, { type: 'open-index-artwork', artworkId: 'a', order: ['a'], scrollTop: 20 })
  assert.deepEqual(overlayReducer(detail, { type: 'filter', filters: { section: 'sketches', year: 'all' } }), detail)
})
