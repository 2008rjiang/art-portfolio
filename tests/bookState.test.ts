import assert from 'node:assert/strict'
import { test } from 'node:test'
import { artworks } from '../src/data/artworks.ts'
import { buildReadingPlan, pages, phonePages, spreads, featuredArtworkIds } from '../src/data/bookLayout.ts'
import { getBookView, navigate } from '../src/lib/bookState.ts'
import { editorial, primaryArtworks } from '../src/data/editorial.ts'

const primary = primaryArtworks(artworks)

test('editorial choices resolve exact IDs, date cutoff and named exceptions without altering the catalog', () => {
  assert.deepEqual(featuredArtworkIds, ['balance', 'fleeting-eternity', 'oil-portrait-study'])
  assert.equal(editorial.notebook.afterYear, 2022)
  assert.deepEqual(primary.map((artwork) => artwork.id), ['oil-landscape-study', 'masquerade', 'fleeting-eternity', 'abstract-acrylic-1', 'colorful-abstract', 'oil-portrait-study', 'the-color-of-laughter', 'silver', 'balance', 'sisters', 'bust-sketch-5', 'sketch-study-2'])
  assert.equal(artworks.length, 24)
  assert.ok(!primary.some((artwork) => artwork.id === 'abstract-acrylic-2' || artwork.id === 'sketch-study'))
  const fixture = artworks.map((artwork) => ({ ...artwork, year: null }))
  assert.deepEqual(primaryArtworks(fixture).map((artwork) => artwork.id), fixture.filter((artwork) => (editorial.notebook.exceptions as readonly string[]).includes(artwork.id)).map((artwork) => artwork.id))
})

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
  const expected = (['paintings', 'sketches'] as const).flatMap((section) => primary.filter((item) => item.section === section).sort((a, b) => a.year === null ? b.year === null ? 0 : 1 : b.year === null ? -1 : b.year - a.year).map((item) => item.id))
  assert.deepEqual(interior.flatMap((page) => page.artworkIds), expected)
  assert.equal(new Set(interior.flatMap((page) => page.artworkIds)).size, primary.length)
  for (const spread of spreads) assert.equal(spread.pages.length, 2)
  for (const page of phonePages.filter((page) => page.section !== 'home')) assert.equal(page.artworkIds.length, 1)
})

test('sorting before pagination retains tied and undated source order without changing homepage features or data', () => {
  const fixture = artworks.map((artwork, index) => ({ ...artwork, year: index % 3 === 0 ? null : index % 2 ? 2024 : 2023 }))
  const before = structuredClone(fixture)
  const plan = buildReadingPlan(fixture)
  for (const section of ['paintings', 'sketches'] as const) {
    const expected = primaryArtworks(fixture).filter((item) => item.section === section).sort((a, b) => a.year === null ? b.year === null ? 0 : 1 : b.year === null ? -1 : b.year - a.year).map((item) => item.id)
    assert.deepEqual(plan.spreads.filter((spread) => spread.section === section).flatMap((spread) => spread.pages.flatMap((page) => page.artworkIds)), expected)
    assert.deepEqual(plan.phonePages.filter((page) => page.section === section).flatMap((page) => page.artworkIds), expected)
  }
  assert.deepEqual(plan.spreads[0].pages[1].artworkIds, featuredArtworkIds)
  assert.deepEqual(fixture, before)
})

test('primary comparisons preserve featured space, exclude secondary works and retain individual phone layouts', () => {
  const interior = spreads.flatMap((spread) => spread.pages).filter((page) => page.section !== 'home')
  for (const id of featuredArtworkIds) assert.deepEqual(interior.find((page) => page.artworkIds.includes(id))!.artworkIds, [id])
  const landscapePair = interior.find((page) => page.artworkIds.includes('masquerade'))!
  assert.deepEqual(landscapePair.artworkIds, ['masquerade', 'abstract-acrylic-1'])
  assert.equal(landscapePair.composition, 'stack')
  assert.equal(landscapePair.yearLabel, '2022')
  assert.ok(interior.every((page) => page.artworkIds.length > 0))
  assert.equal(spreads.length, 6)
  assert.equal(phonePages.length, 14)
  assert.ok(phonePages.every((page) => !page.composition && !page.columnWeights))
  // If a supplied year changes, overrides must respect the new reading order.
  const changed = artworks.map((artwork) => artwork.id === 'masquerade' ? { ...artwork, year: 2030 } : artwork)
  const plan = buildReadingPlan(changed)
  assert.ok(!plan.spreads.some((spread) => spread.pages.some((page) => page.artworkIds.includes('masquerade') && page.artworkIds.includes('abstract-acrylic-1'))))
})

test('odd future selections balance consecutive nonfeatured works without empty terminal pages', () => {
  const sample = artworks.filter((artwork) => ['fleeting-eternity', 'colorful-abstract', 'the-color-of-laughter', 'oil-landscape-study', 'oil-portrait-study'].includes(artwork.id))
  const plan = buildReadingPlan(sample)
  const paintingPages = plan.spreads.filter((spread) => spread.section === 'paintings').flatMap((spread) => spread.pages)
  assert.ok(paintingPages.every((page) => page.kind !== 'verso'))
  assert.deepEqual(paintingPages.find((page) => page.artworkIds.includes('fleeting-eternity'))!.artworkIds, ['fleeting-eternity'])
  assert.deepEqual(paintingPages.find((page) => page.artworkIds.includes('oil-portrait-study'))!.artworkIds, ['oil-portrait-study'])
  assert.deepEqual(paintingPages.flatMap((page) => page.artworkIds), ['fleeting-eternity', 'colorful-abstract', 'the-color-of-laughter', 'oil-landscape-study', 'oil-portrait-study'])
  const pairOnly = buildReadingPlan(artworks.filter((artwork) => ['masquerade', 'abstract-acrylic-1'].includes(artwork.id)))
  assert.ok(pairOnly.spreads.filter((spread) => spread.section === 'paintings').every((spread) => spread.pages.every((page) => page.artworkIds.length > 0)))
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
  for (let index = 0; index < spreads.length - 1; index++) assert.equal(step(spreads[index].pages[0].pageIds[0], 1), spreads[index + 1].pages[0].pageIds[0])
  const last = pages.at(-1)!.id
  assert.equal(step(last, 1), last)
  const drawings = spreads.findIndex((spread) => spread.section === 'sketches')
  assert.equal(step(spreads[drawings].pages[0].pageIds[0], -1), spreads[drawings - 1].pages[0].pageIds[0])
})

test('phone controls visit every page in sequence without skipping grouped art', () => {
  let position = pages[0].id as typeof pages[number]['id']
  for (let index = 0; index < pages.length; index++) {
    assert.equal(position, pages[index].id)
    assert.equal(getBookView(position, 'single').pages.length, 1)
    position = navigate(position, { type: 'step', direction: 1, mode: 'single' })
  }
  assert.equal(position, pages.at(-1)!.id)
})

test('responsive projection retains the exact page and artwork anchor', () => {
  for (const page of pages) {
    const desktop = getBookView(page.id, 'spread')
    assert.ok(desktop.pages.some((plan) => plan.pageIds.includes(page.id)))
    const phone = getBookView(page.id, 'single')
    assert.equal(phone.pages[0].pageIds[0], page.id)
    for (const id of page.artworkIds) assert.ok(phone.pages[0].artworkIds.includes(id))
  }
  assert.equal(navigate('masquerade', { type: 'edge', edge: 'last', mode: 'spread' }), spreads.at(-1)!.pages[0].pageIds[0])
  assert.equal(navigate('masquerade', { type: 'edge', edge: 'first', mode: 'single' }), 'welcome')
})
