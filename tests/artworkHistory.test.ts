import assert from 'node:assert/strict'
import { test } from 'node:test'
import { artworkUrl, baseBeforeDetail, historyNamespace, readPortfolioEntry } from '../src/lib/artworkHistory.ts'
import { overlayReducer } from '../src/lib/overlayState.ts'
import { defaultFilters } from '../src/lib/collection.ts'

test('artwork URLs preserve unrelated parameters and hashes and clear invalid identities gracefully', () => {
  assert.equal(artworkUrl('https://portfolio.test/?ref=cv#work', 'balance'), '/?ref=cv&artwork=balance#work')
  assert.equal(artworkUrl('https://portfolio.test/?ref=cv&artwork=balance#work'), '/?ref=cv#work')
  for (const id of ['not-a-work', 'Balance', '', '<script>']) {
    const entry = readPortfolioEntry(`https://portfolio.test/?artwork=${encodeURIComponent(id)}`, null, 'entry')
    assert.equal(entry.overlay.view, 'closed')
    assert.equal(entry.position, 'welcome')
  }
})

test('direct primary links close to their notebook anchor while secondary links close to a revealed All Works entry', () => {
  const primary = readPortfolioEntry('https://portfolio.test/?artwork=balance', null, 'direct')
  assert.equal(primary.position, 'balance')
  assert.equal(primary.returnKey, undefined)
  assert.equal(primary.overlay.view, 'detail')
  if (primary.overlay.view !== 'detail') return
  assert.deepEqual(primary.overlay.returnTo, { view: 'book' })
  assert.ok(primary.overlay.order.includes('balance'))
  assert.ok(!primary.overlay.order.includes('bust-sketch'))
  const secondary = readPortfolioEntry('https://portfolio.test/?artwork=oil-study-2', null, 'direct-secondary')
  assert.equal(secondary.position, 'welcome')
  assert.equal(secondary.returnKey, undefined)
  if (secondary.overlay.view !== 'detail' || secondary.overlay.returnTo.view !== 'collection') assert.fail('Missing collection origin')
  assert.equal(secondary.overlay.order.length, 24)
  assert.equal(secondary.overlay.returnTo.context.focusArtworkId, 'oil-study-2')
  assert.equal(secondary.overlay.returnTo.context.revealArtwork, true)
})

test('refresh and Back restore serialized gallery filters, original scroll/focus, book anchor and viewer order', () => {
  const filters = { ...defaultFilters, section: 'sketches' as const, medium: 'pencil', order: 'oldest' as const }
  const overlay = overlayReducer({ view: 'collection', context: { filters, scrollTop: 0 } }, { type: 'open-index-artwork', artworkId: 'bust-sketch', order: ['bust-sketch', 'bust-sketch-2'], scrollTop: 412 })
  if (overlay.view !== 'detail') assert.fail('Missing detail')
  const entry = { version: 1 as const, key: 'viewer', returnKey: 'origin', position: 'fleeting-eternity', overlay, focus: { kind: 'collection' as const } }
  assert.deepEqual(readPortfolioEntry('https://portfolio.test/?artwork=bust-sketch', { [historyNamespace]: entry }, 'new'), entry)
  const base = baseBeforeDetail(entry, overlay)
  assert.deepEqual(readPortfolioEntry('https://portfolio.test/', { [historyNamespace]: base }, 'unused', true), base)
  assert.equal(base.overlay.view, 'collection')
  if (base.overlay.view !== 'collection') return
  assert.equal(base.overlay.context.scrollTop, 412)
  assert.equal(base.overlay.context.focusArtworkId, 'bust-sketch')
  assert.deepEqual(base.overlay.context.filters, filters)
  assert.equal(readPortfolioEntry('https://portfolio.test/', { [historyNamespace]: base }, 'remount').overlay.view, 'closed')
})

test('malformed or stale history cannot select missing notebook anchors or invalid artwork records', () => {
  const bad = { version: 1, key: 'bad', position: 'oil-study-2', overlay: { view: 'detail', artworkId: 'balance', order: ['bogus'], returnTo: { view: 'collection' } } }
  const entry = readPortfolioEntry('https://portfolio.test/?artwork=balance', { [historyNamespace]: bad }, 'fresh')
  assert.equal(entry.position, 'balance')
  assert.equal(entry.key, 'fresh')
  assert.equal(entry.overlay.view, 'detail')
})
