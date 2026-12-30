import assert from 'node:assert/strict'
import { test } from 'node:test'
import { artworks } from '../src/data/artworks.ts'
import { pages, phonePages, spreads } from '../src/data/bookLayout.ts'
import { getBookView, navigate } from '../src/lib/bookState.ts'

test('every layout references known, uniquely identified content', () => {
  assert.equal(new Set(artworks.map((item) => item.id)).size, artworks.length)
  assert.equal(new Set(pages.map((item) => item.id)).size, pages.length)
  const artworkIds = new Set(artworks.map((item) => item.id))
  for (const page of [...phonePages, ...spreads.flatMap((spread) => spread.pages)]) {
    for (const id of page.artworkIds) assert.ok(artworkIds.has(id), `Missing artwork ${id}`)
  }
  for (const page of pages) {
    assert.equal(spreads.filter((spread) => spread.pages.some((plan) => plan.pageIds.includes(page.id))).length, 1)
  }
})

test('section jumps derive their destinations from the layout', () => {
  assert.equal(navigate('sisters', { type: 'section', section: 'home' }), 'welcome')
  for (const section of ['paintings', 'sketches'] as const) {
    const position = navigate('welcome', { type: 'section', section })
    assert.equal(position, pages.find((page) => page.section === section)!.id)
    assert.equal(getBookView(position, 'single').section, section)
    assert.equal(getBookView(position, 'spread').section, section)
  }
})

test('revised compositions keep every artwork once in the interior and preserve reading order', () => {
  const interior = spreads.filter((spread) => spread.section !== 'home').flatMap((spread) => spread.pages)
  assert.equal(spreads.length, 4)
  assert.deepEqual(interior.flatMap((page) => page.artworkIds), artworks.map((artwork) => artwork.id))
  assert.deepEqual(interior.filter((page) => page.section === 'paintings').map((page) => page.artworkIds.length), [2, 3, 2, 2])
  assert.deepEqual(interior.filter((page) => page.section === 'sketches').map((page) => page.artworkIds.length), [1, 1])
  for (const page of phonePages.filter((page) => page.section !== 'home')) assert.equal(page.artworkIds.length, 1)
})

test('progress jumps derive spread destinations from the actual plan and preserve same-spread anchors', () => {
  for (const spread of spreads) {
    const target = navigate('welcome', { type: 'spread', spreadId: spread.id })
    assert.equal(target, spread.pages[0].pageIds[0])
    assert.equal(getBookView(target, 'spread').count, spreads.length)
  }
  assert.equal(navigate('masquerade', { type: 'spread', spreadId: 'paintings' }), 'masquerade')
  assert.equal(navigate('sisters', { type: 'spread', spreadId: 'does-not-exist' }), 'sisters')
  assert.equal(navigate('sisters', { type: 'spread', spreadId: 'opening' }), 'welcome')
})

test('desktop controls advance exactly one spread and stop at boundaries', () => {
  const step = (position: typeof pages[number]['id'], direction: -1 | 1) => navigate(position, { type: 'step', direction, mode: 'spread' })
  assert.equal(step('welcome', -1), 'welcome')
  assert.equal(step('welcome', 1), 'oil-landscape-study')
  assert.equal(step('masquerade', 1), 'colorful-abstract')
  assert.equal(step('sisters', 1), 'sisters')
  assert.equal(step('silver', -1), 'colorful-abstract')
})

test('phone controls visit every page in sequence without skipping grouped art', () => {
  let position = pages[0].id as typeof pages[number]['id']
  for (let index = 0; index < pages.length; index++) {
    assert.equal(position, pages[index].id)
    assert.equal(getBookView(position, 'single').pages.length, 1)
    position = navigate(position, { type: 'step', direction: 1, mode: 'single' })
  }
  assert.equal(position, 'sisters')
})

test('responsive projection retains the exact page and artwork anchor', () => {
  for (const page of pages) {
    const desktop = getBookView(page.id, 'spread')
    assert.ok(desktop.pages.some((plan) => plan.pageIds.includes(page.id)))
    const phone = getBookView(page.id, 'single')
    assert.equal(phone.pages[0].pageIds[0], page.id)
    for (const id of page.artworkIds) assert.ok(phone.pages[0].artworkIds.includes(id))
  }
  assert.equal(navigate('masquerade', { type: 'edge', edge: 'last', mode: 'spread' }), 'silver')
  assert.equal(navigate('masquerade', { type: 'edge', edge: 'first', mode: 'single' }), 'welcome')
})
