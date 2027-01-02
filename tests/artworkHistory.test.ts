import assert from 'node:assert/strict'
import { test } from 'node:test'
import { artworkUrl, baseBeforeDetail, entryDestination, historyNamespace, portfolioUrl, readPortfolioEntry } from '../src/lib/artworkHistory.ts'
import { pages } from '../src/data/bookLayout.ts'
import { featuredArtworkIds } from '../src/data/editorial.ts'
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

test('all five destinations resolve from the reading plan and normalize only owned URL parameters', () => {
  for (const view of ['home', 'paintings', 'sketches', 'all-works', 'bio'] as const) {
    const href = `https://portfolio.test/portfolio/?ref=cv&view=${view}#notebook`
    const entry = readPortfolioEntry(href, null, view)
    assert.equal(entryDestination(entry), view)
    assert.equal(entry.returnKey, undefined)
    assert.equal(entry.overlayReturnKey, undefined)
    assert.equal(entry.position, pages.find((page) => page.section === (view === 'all-works' || view === 'bio' ? 'home' : view))!.id)
    const normalized = new URL(portfolioUrl(href, entry), href)
    assert.equal(normalized.pathname, '/portfolio/')
    assert.equal(normalized.searchParams.get('ref'), 'cv')
    assert.equal(normalized.hash, '#notebook')
    assert.equal(normalized.searchParams.get('view'), view === 'home' ? null : view)
  }
  const invalid = readPortfolioEntry('https://portfolio.test/?view=bogus&artwork=balance', null, 'invalid')
  assert.equal(invalid.position, 'welcome')
  assert.equal(portfolioUrl('https://portfolio.test/?view=bogus&artwork=balance&ref=cv', invalid), '/?ref=cv')
})

test('explicit gallery and homepage artwork contexts coexist with legacy primary and secondary links', () => {
  const gallery = readPortfolioEntry('https://portfolio.test/?view=all-works&artwork=balance', null, 'gallery')
  assert.equal(gallery.position, 'welcome')
  if (gallery.overlay.view !== 'detail') assert.fail('Missing detail')
  assert.equal(gallery.overlay.returnTo.view, 'collection')
  assert.equal(gallery.overlay.order.length, 24)
  const featured = readPortfolioEntry('https://portfolio.test/?view=home&artwork=balance', null, 'featured')
  assert.equal(featured.position, 'welcome')
  if (featured.overlay.view !== 'detail') assert.fail('Missing featured detail')
  assert.deepEqual(featured.overlay.order, featuredArtworkIds)
  assert.equal(readPortfolioEntry('https://portfolio.test/?artwork=balance', null, 'legacy').position, 'balance')
})

test('refresh restores destination snapshots only when they match the requested view', () => {
  const entry = readPortfolioEntry('https://portfolio.test/?view=all-works', null, 'gallery')
  entry.position = 'the-color-of-laughter'
  entry.overlayReturnKey = 'notebook'
  if (entry.overlay.view !== 'collection') assert.fail('Missing collection')
  entry.overlay.context = { filters: { ...defaultFilters, section: 'sketches', order: 'oldest' }, scrollTop: 374 }
  assert.deepEqual(readPortfolioEntry('https://portfolio.test/?view=all-works', { [historyNamespace]: entry }, 'reload'), entry)
  const changed = readPortfolioEntry('https://portfolio.test/?view=bio', { [historyNamespace]: entry }, 'different')
  assert.equal(changed.overlay.view, 'about')
  assert.equal(changed.position, 'welcome')
  assert.equal(changed.overlayReturnKey, undefined)
})
