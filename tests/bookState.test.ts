import assert from 'node:assert/strict'
import { test } from 'node:test'
import { artworks } from '../src/data/artworks.ts'
import { buildReadingPlan, pages, phonePages, spreads, featuredArtworkIds } from '../src/data/bookLayout.ts'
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

test('chronological pagination keeps every artwork once, before and across spread boundaries', () => {
  const interior = spreads.filter((spread) => spread.section !== 'home').flatMap((spread) => spread.pages)
  assert.equal(spreads.length, 5)
  assert.deepEqual(interior.flatMap((page) => page.artworkIds), ['self-portrait-in-gold', 'fleeting-eternity', 'colorful-abstract', 'the-color-of-laughter', 'oil-landscape-study', 'oil-portrait-study', 'masquerade', 'abstract-acrylic-1', 'abstract-acrylic-2', 'silver', 'sisters'])
  assert.deepEqual(interior.filter((page) => page.section === 'paintings').map((page) => page.artworkIds.length), [1, 1, 2, 2, 2, 1])
  assert.deepEqual(interior.filter((page) => page.section === 'sketches').map((page) => page.artworkIds.length), [1, 1])
  for (const page of phonePages.filter((page) => page.section !== 'home')) assert.equal(page.artworkIds.length, 1)
})

test('sorting before pagination retains tied and undated source order without changing homepage features or data', () => {
  const fixture = artworks.map((artwork, index) => ({ ...artwork, year: index % 3 === 0 ? null : index % 2 ? 2024 : 2023 }))
  const before = structuredClone(fixture)
  const plan = buildReadingPlan(fixture)
  for (const section of ['paintings', 'sketches'] as const) {
    const expected = fixture.filter((item) => item.section === section).sort((a, b) => a.year === null ? b.year === null ? 0 : 1 : b.year === null ? -1 : b.year - a.year).map((item) => item.id)
    assert.deepEqual(plan.spreads.filter((spread) => spread.section === section).flatMap((spread) => spread.pages.flatMap((page) => page.artworkIds)), expected)
    assert.deepEqual(plan.phonePages.filter((page) => page.section === section).flatMap((page) => page.artworkIds), expected)
  }
  assert.deepEqual(plan.spreads[0].pages[1].artworkIds, featuredArtworkIds)
  assert.deepEqual(fixture, before)
})

test('progress jumps derive spread destinations from the actual plan and preserve same-spread anchors', () => {
  for (const spread of spreads) {
    const target = navigate('welcome', { type: 'spread', spreadId: spread.id })
    assert.equal(target, spread.pages[0].pageIds[0])
    assert.equal(getBookView(target, 'spread').count, spreads.length)
  }
  assert.equal(navigate('fleeting-eternity', { type: 'spread', spreadId: 'paintings' }), 'fleeting-eternity')
  assert.equal(navigate('sisters', { type: 'spread', spreadId: 'does-not-exist' }), 'sisters')
  assert.equal(navigate('sisters', { type: 'spread', spreadId: 'opening' }), 'welcome')
})

test('desktop controls advance exactly one spread and stop at boundaries', () => {
  const step = (position: typeof pages[number]['id'], direction: -1 | 1) => navigate(position, { type: 'step', direction, mode: 'spread' })
  assert.equal(step('welcome', -1), 'welcome')
  assert.equal(step('welcome', 1), 'self-portrait-in-gold')
  assert.equal(step('fleeting-eternity', 1), 'colorful-abstract')
  assert.equal(step('masquerade', 1), 'silver')
  assert.equal(step('sisters', 1), 'sisters')
  assert.equal(step('silver', -1), 'masquerade')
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
