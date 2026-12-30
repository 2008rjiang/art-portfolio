import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { artworks, developmentArtworks } from '../src/data/artworks.ts'
import { pages } from '../src/data/bookLayout.ts'
import { collectionMedia, collectionResults, collectionYears, defaultFilters, normalizeMedium, sectionOrder, updateCollectionFilters } from '../src/lib/collection.ts'
import type { Artwork } from '../src/data/artworks.ts'

test('every imported original has a unique record, local image and book destination', () => {
  assert.equal(artworks.length, 11)
  assert.equal(new Set(artworks.map((item) => item.id)).size, 11)
  for (const artwork of artworks) {
    assert.ok(artwork.sourceFile && existsSync(artwork.sourceFile))
    assert.ok(existsSync(`public${decodeURIComponent(artwork.image)}`))
    assert.ok(pages.some((page) => (page.artworkIds as readonly string[]).includes(artwork.id)))
    assert.equal(artwork.isSample, false)
    assert.ok(artwork.width > 0 && artwork.height > 0)
  }
  assert.ok(developmentArtworks.every((item) => item.isSample))
  assert.ok(!developmentArtworks.some((item) => artworks.some((active) => active.id === item.id)))
})

const fixture: Artwork[] = [
  { ...artworks[0], id: 'a', section: 'paintings', medium: 'Oil on canvas', year: 2024 },
  { ...artworks[0], id: 'b', section: 'paintings', medium: 'Acrylic', year: 2025 },
  { ...artworks[0], id: 'c', section: 'sketches', medium: 'Charcoal on paper', year: 2024 },
  { ...artworks[0], id: 'd', section: 'sketches', medium: 'Graphite pencil', year: null },
  { ...artworks[0], id: 'e', section: 'paintings', medium: 'Mixed Media', year: null },
  { ...artworks[0], id: 'f', section: 'paintings', medium: 'Oil', year: 2022 },
]

test('confirmed medium labels normalize conservatively without filename inference', () => {
  for (const [label, expected] of [['Oil on canvas', 'Oil'], ['  OIL  on linen ', 'Oil'], ['Acrylic', 'Acrylic'], ['Charcoal on paper', 'Charcoal'], ['Graphite pencil', 'Pencil'], ['Pencil on paper', 'Pencil']]) {
    assert.equal(normalizeMedium(label), expected)
  }
  for (const label of [null, '', 'Mixed Media', 'Oil pastel', 'Oil / Acrylic', 'Charcoal and Pencil', 'Graphite', 'Pastel on paper', 'oil painting.jpg']) {
    assert.equal(normalizeMedium(label), null)
  }
})

test('newest/oldest sorting is stable within years and keeps null years last without mutating records', () => {
  const source = [...fixture, { ...fixture[0], year: 2030 }]
  const before = structuredClone(source)
  assert.deepEqual(collectionResults(source, defaultFilters).map((item) => item.id), ['b', 'a', 'c', 'f', 'd', 'e'])
  assert.deepEqual(collectionResults(source, { ...defaultFilters, order: 'oldest' }).map((item) => item.id), ['f', 'a', 'c', 'b', 'd', 'e'])
  assert.deepEqual(source, before)
  assert.deepEqual(collectionYears(fixture), [2025, 2024, 2022])
})

test('medium, year and section filters combine and keep mixed/unknown works accessible through All', () => {
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, medium: 'Oil' }).map((item) => item.id), ['a', 'f'])
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, medium: 'Oil', year: 2024 }).map((item) => item.id), ['a'])
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, section: 'sketches', year: 'undated' }).map((item) => item.id), ['d'])
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, year: 'undated' }).map((item) => item.id), ['d', 'e'])
  assert.equal(collectionResults(fixture, { ...defaultFilters, section: 'sketches', year: 2025 }).length, 0)
  assert.ok(collectionResults(fixture, defaultFilters).some((item) => item.id === 'e'))
})

test('section changes reset incompatible media while retaining compatible filters and order', () => {
  assert.deepEqual(collectionMedia(fixture, 'all'), ['Oil', 'Acrylic', 'Charcoal', 'Pencil'])
  assert.deepEqual(collectionMedia(fixture, 'paintings'), ['Oil', 'Acrylic'])
  assert.deepEqual(collectionMedia(fixture, 'sketches'), ['Charcoal', 'Pencil'])
  const filters = { ...defaultFilters, section: 'paintings' as const, medium: 'Acrylic' as const, year: 2024, order: 'oldest' as const }
  assert.deepEqual(updateCollectionFilters(fixture, filters, { section: 'sketches' }), { ...filters, section: 'sketches', medium: 'all' })
  assert.equal(updateCollectionFilters(fixture, filters, { section: 'all' }).medium, 'Acrylic')
  assert.equal(filters.medium, 'Acrylic')
})

test('book detail order is confined to the selected artwork section', () => {
  assert.deepEqual(sectionOrder(artworks, 'sisters'), ['silver', 'sisters'])
  assert.equal(sectionOrder(artworks, 'masquerade').length, 9)
  assert.deepEqual(sectionOrder(artworks, 'does-not-exist'), [])
})
